import db from '../models/index.js';

const { Remark, ResultRemark, ResultIssue, Sequelize } = db;
const { Op } = Sequelize;

/**
 * Utility to sort items by createdAt descending
 */
export const sortByNewest = (items = []) =>
  [...items].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

/**
 * Consolidate a unified remark history from multiple sources
 */
export const buildUnifiedRemarkHistory = (record = {}) => {
  const directRemarks = (Array.isArray(record.remarks) ? record.remarks : []).map((r) => ({
    id: r.id,
    text: r.text,
    role: r.role,
    createdAt: r.createdAt,
    section: 'Process'
  }));

  // Fallback for record.remark if no direct remarks exist
  if (directRemarks.length === 0 && record.remark) {
    directRemarks.push({
      text: record.remark,
      role: 'RESULT_ADMIN',
      createdAt: record.createdAt || record.updatedAt,
      section: 'Process'
    });
  }

  const issueRemarks = (Array.isArray(record.issues) ? record.issues : []).flatMap((issue) => {
    const list = (issue.remarks || []).map((r) => ({
      id: r.id,
      text: r.text,
      role: r.role,
      createdAt: r.createdAt,
      section: issue.status === 'Resolved' ? 'Resolved' : 'Issue'
    }));

    // Fallback for issue.remark (initial) and issue.replyRemark (latest)
    if (issue.remark) {
      const exists = list.some(r => r.text === issue.remark);
      if (!exists) {
        list.push({
          text: issue.remark,
          role: 'COORDINATOR',
          createdAt: issue.createdAt,
          section: 'Issue'
        });
      }
    }
    if (issue.replyRemark) {
      const exists = list.some(r => r.text === issue.replyRemark);
      if (!exists) {
        list.push({
          text: issue.replyRemark,
          role: 'RESULT_ADMIN',
          createdAt: issue.updatedAt,
          section: 'Resolved'
        });
      }
    }
    return list;
  });

  return sortByNewest([...directRemarks, ...issueRemarks]);
};

/**
 * Add a remark to the unified ResultRemark table
 */
export const addResultRemark = async (
  { resultId, sourceType, remark, section = 'Process' },
  transaction
) => {
  const cleaned = String(remark || '').trim();
  if (!cleaned) return null;
  
  return ResultRemark.create(
    { resultId: Number(resultId), sourceType, section, remark: cleaned },
    { transaction }
  );
};

/**
 * Fetch remark history for a specific result/OMR record
 */
export const fetchResultRemarkHistory = async (resultId, sourceType) => {
  if (!resultId || !sourceType) return [];
  
  const rows = await ResultRemark.findAll({
    where: { resultId: Number(resultId), sourceType },
    order: [['createdAt', 'DESC']]
  });
  
  return rows.map((r) => ({
    id: r.id,
    text: r.remark,
    createdAt: r.createdAt,
    section: r.section
  }));
};

/**
 * Enrich an issue object with its full remark history
 */
export const withIssueRemarkHistory = async (issueLike) => {
  const plain = issueLike?.toJSON ? issueLike.toJSON() : issueLike;
  
  // Identify source to fetch ResultRemark history
  let sourceId = null;
  let sourceType = null;
  
  if (plain.resultId) { sourceId = plain.resultId; sourceType = 'RESULT'; }
  else if (plain.omrReceivedId) { sourceId = plain.omrReceivedId; sourceType = 'OMR'; }
  else if (plain.cbcsOmrReceivedId) { sourceId = plain.cbcsOmrReceivedId; sourceType = 'CBCS_OMR'; }

  const remarkHistoryFromDB = await fetchResultRemarkHistory(sourceId, sourceType);
  
  const historyList = [...remarkHistoryFromDB, ...(plain.remarks || []).map(r => ({
    id: r.id,
    text: r.text || r.remark,
    role: r.role || 'RESULT_ADMIN',
    createdAt: r.createdAt,
    section: r.section || (plain.status === 'Resolved' ? 'Resolved' : 'Issue')
  }))];

  // Add model field fallbacks
  if (plain.remark) {
    if (!historyList.some(r => r.text === plain.remark)) {
      historyList.push({ text: plain.remark, role: 'COORDINATOR', createdAt: plain.createdAt, section: 'Issue' });
    }
  }
  if (plain.replyRemark) {
    if (!historyList.some(r => r.text === plain.replyRemark)) {
      historyList.push({ text: plain.replyRemark, role: 'RESULT_ADMIN', createdAt: plain.updatedAt, section: 'Resolved' });
    }
  }

  const sortedHistory = sortByNewest(historyList);

  return {
    ...plain,
    remarkHistory: sortedHistory,
    remarks: sortedHistory // backward compatibility
  };
};
