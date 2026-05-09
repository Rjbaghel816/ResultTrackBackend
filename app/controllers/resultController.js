import db from '../models/index.js';
import * as remarkService from '../services/remarkService.js';

const { Result, Remark, ResultIssue, ResultRemark, course: Course } = db;

const includeRemarks = [
  {
    model: Remark,
    as: 'remarks',
    attributes: ['id', 'text', 'role', 'createdAt'],
    required: false
  }
];

const orderByOldest = [
  ['createdAt', 'ASC'],
  [{ model: Remark, as: 'remarks' }, 'createdAt', 'ASC']
];

/**
 * Legacy helper for direct Remark table additions
 */
const addRemark = async (resultId, text, role, transaction) => {
  if (!text || !String(text).trim()) return null;
  return Remark.create(
    { resultId, text: String(text).trim(), role },
    { transaction }
  );
};



export const createResult = async (req, res) => {
  const tx = await db.sequelize.transaction();
  try {
    const { 
      className, 
      session, 
      type, 
      sessionalMarksConfirmed, 
      remark,
      rollNumber,
      enrollmentNumber 
    } = req.body;

    if (!className || !session) {
      await tx.rollback();
      return res.status(400).json({ success: false, message: 'className and session are required' });
    }

    if (!sessionalMarksConfirmed) {
      await tx.rollback();
      return res.status(400).json({
        success: false,
        message: 'Sessional marks must be confirmed before submit'
      });
    }

    const created = await Result.create(
      {
        className,
        session,
        rollNumber,
        enrollmentNumber,
        type: type === 'CBCS' ? 'CBCS' : 'NON_CBCS',
        theoryMarksGenerated: true,
        sessionalMarksConfirmed: true,
        status: 'OMR_NOT_RECEIVED'
      },
      { transaction: tx }
    );

    await addRemark(created.id, remark, 'COORDINATOR', tx);
    await remarkService.addResultRemark(
      { resultId: created.id, sourceType: 'RESULT', remark, section: 'Process' },
      tx
    );

    await tx.commit();

    const withRelations = await Result.findByPk(created.id, { include: includeRemarks });
    return res.status(201).json({ success: true, data: withRelations });
  } catch (error) {
    await tx.rollback();
    return res.status(500).json({
      success: false,
      message: 'Failed to create result',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

export const getAllResults = async (_req, res) => {
  try {
    console.log('Fetching all records from omr_received_details...');
    
    // RAW QUERY TEST: Verify database accessibility directly
    try {
      const [rawResults] = await db.sequelize.query('SELECT * FROM omr_received_details LIMIT 1');
      console.log('✅ Raw SQL Test Success. Sample row:', rawResults[0]);
    } catch (rawError) {
      console.error('❌ Raw SQL Test Failed:', rawError.message);
    }

    // Shared remark source:
    // - direct result remarks
    // - issue remarks linked via omrReceivedId -> result_issues -> remarks
    const include = [
      {
        model: db.course,
        as: 'course',
        attributes: ['id', 'courseName', 'session'],
        required: false
      },
      {
        model: db.Remark,
        as: 'remarks',
        attributes: ['id', 'text', 'role', 'createdAt'],
        required: false
      },
      {
        model: db.ResultIssue,
        as: 'issues',
        attributes: ['id', 'status'],
        required: false,
        include: [
          {
            model: db.Remark,
            as: 'remarks',
            attributes: ['id', 'text', 'role', 'createdAt'],
            required: false
          }
        ]
      }
    ];

    const results = await db.OMRReceivedDetails.findAll({
      include: include,
      order: [['createdAt', 'DESC']]
    });

    const { Op } = db.Sequelize;
    const resultIds = results.map((row) => row.id);
    
    // Fetch ResultRemarks for ALL possible source types to ensure visibility
    // This handles cases where a remark might have been saved as 'RESULT' instead of 'OMR'
    const historyRows = resultIds.length
      ? await ResultRemark.findAll({
          where: {
            resultId: { [Op.in]: resultIds }
          },
          order: [['createdAt', 'DESC']]
        })
      : [];

    const historyMap = historyRows.reduce((acc, row) => {
      if (!acc[row.resultId]) acc[row.resultId] = [];
      acc[row.resultId].push({
        id: row.id,
        text: row.remark,
        role: 'RESULT_ADMIN', // Default role for direct remarks
        createdAt: row.createdAt,
        section: row.section
      });
      return acc;
    }, {});

    const enrichedResults = results.map((row) => {
      const plain = row.toJSON();
      
      // Combine direct ResultRemarks with Issue-based remarks
      const directHistory = historyMap[plain.id] || [];
      const unifiedHistory = remarkService.buildUnifiedRemarkHistory(plain);
      
      // Merge and sort by newest first
      const remarkHistory = remarkService.sortByNewest([...directHistory, ...unifiedHistory]);
      
      return {
        ...plain,
        remarkHistory,
        remarks: remarkHistory // For backward compatibility
      };
    });



    console.log(`Successfully fetched ${enrichedResults.length} records.`);
    return res.status(200).json({ success: true, data: enrichedResults });
  } catch (error) {
    console.error('🔥 Backend Model Query Failed, attempting RAW fallback...', error.message);
    
    try {
      // FALLBACK: Direct SQL if model/association is broken
      const [rawResults] = await db.sequelize.query('SELECT * FROM omr_received_details ORDER BY createdAt DESC');
      console.log('✅ Raw Fallback Success');
      return res.status(200).json({ success: true, data: rawResults, isRaw: true });
    } catch (rawError) {
      console.error('🔥 CRITICAL: Raw Fallback also failed!', rawError.message);
      return res.status(500).json({
        success: false,
        message: 'Database query failed completely',
        error: rawError.message,
        stack: rawError.stack
      });
    }
  }
};

export const getResultAdminDashboard = async (_req, res) => {
  try {
    const [pending, inProgress, returned] = await Promise.all([
      Result.findAll({
        where: { status: 'OMR_NOT_RECEIVED', isReturned: false, isCompleted: false },
        include: includeRemarks,
        order: orderByOldest
      }),
      Result.findAll({
        where: { status: 'IN_PROCESS', isReturned: false, isCompleted: false },
        include: includeRemarks,
        order: orderByOldest
      }),
      Result.findAll({
        where: { isReturned: true, isCompleted: false },
        include: includeRemarks,
        order: orderByOldest
      })
    ]);

    return res.status(200).json({
      success: true,
      data: { pending, inProgress, returned }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch result admin dashboard',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Bulk mark results as complete (works with OMRReceivedDetails table)
export const markResultsComplete = async (req, res) => {
  try {
    console.log('📥 [markResultsComplete] REQ BODY:', JSON.stringify(req.body));

    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least one result ID (ids must be a non-empty array)'
      });
    }

    // Normalise: frontend may send [1,2,3] OR [{ id: 1, date: ... }]
    const normalizedIds = ids
      .map((item) => {
        if (typeof item === 'object' && item !== null) return Number(item.id);
        return Number(item);
      })
      .filter((id) => Number.isInteger(id) && id > 0);

    console.log('🔢 [markResultsComplete] Normalized IDs:', normalizedIds);

    if (normalizedIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid integer IDs found in request'
      });
    }

    // Verify at least one record exists before updating
    const existing = await db.OMRReceivedDetails.findAll({
      where: { id: normalizedIds },
      attributes: ['id']
    });

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No OMR records found for IDs: ${normalizedIds.join(', ')}`
      });
    }

    const foundIds = existing.map((r) => r.id);
    console.log('✅ [markResultsComplete] Records found:', foundIds);

    const [updatedCount] = await db.OMRReceivedDetails.update(
      { status: 'Done' },
      { where: { id: foundIds } }
    );

    console.log(`✅ [markResultsComplete] Updated ${updatedCount} record(s).`);

    return res.status(200).json({
      success: true,
      message: `${updatedCount} result(s) marked as complete`,
      updatedCount
    });
  } catch (error) {
    console.error('❌ [markResultsComplete] MARK COMPLETE ERROR:', error.message);
    console.error(error.stack);
    return res.status(500).json({
      success: false,
      message: 'Failed to mark results as complete',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};


// Get results by status (for filtering)
export const getResultsByStatus = async (req, res) => {
  try {
    const { status } = req.query;
    
    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status parameter is required'
      });
    }

    const results = await Result.findAll({
      where: { status },
      include: includeRemarks,
      order: [['createdAt', 'DESC']]
    });

    // If no results found, return fallback dummy data for better UX
    if (!results || results.length === 0) {
      const fallbackData = getFallbackDataByStatus(status);
      return res.status(200).json({
        success: true,
        data: fallbackData,
        isFallback: true,
        count: fallbackData.length
      });
    }

    return res.status(200).json({
      success: true,
      data: results,
      count: results.length
    });
  } catch (error) {
    // On error, return fallback dummy data
    const { status } = req.query;
    const fallbackData = getFallbackDataByStatus(status);
    return res.status(200).json({
      success: true,
      data: fallbackData,
      isFallback: true,
      isError: true,
      count: fallbackData.length
    });
  }
};

// Helper function to provide fallback data based on status
function getFallbackDataByStatus(status) {
  const fallbackMap = {
    'ISSUE_RAISED': [
      { id: -1, className: 'BSc', session: '2023-2024', rollNumber: 'RS001', enrollmentNumber: 'EN2023001', status: 'ISSUE_RAISED', isDummy: true, remarks: [{ text: 'Sample issue - Marks discrepancy', role: 'COORDINATOR', createdAt: new Date('2024-01-15') }] },
      { id: -2, className: 'BCom', session: '2023-2024', rollNumber: 'CM001', enrollmentNumber: 'EN2023002', status: 'ISSUE_RAISED', isDummy: true, remarks: [{ text: 'Sample issue - Result not uploaded', role: 'COORDINATOR', createdAt: new Date('2024-02-10') }] },
      { id: -3, className: 'BA', session: '2023-2024', rollNumber: 'AR001', enrollmentNumber: 'EN2023003', status: 'ISSUE_RAISED', isDummy: true, remarks: [{ text: 'Sample issue - Incorrect grade', role: 'COORDINATOR', createdAt: new Date('2024-02-20') }] },
      { id: -4, className: 'BSc', session: '2022-2023', rollNumber: 'RS002', enrollmentNumber: 'EN2022001', status: 'ISSUE_RAISED', isDummy: true, remarks: [{ text: 'Sample issue - Missing practical marks', role: 'COORDINATOR', createdAt: new Date('2023-11-05') }] },
      { id: -5, className: 'BCom', session: '2022-2023', rollNumber: 'CM002', enrollmentNumber: 'EN2022002', status: 'ISSUE_RAISED', isDummy: true, remarks: [{ text: 'Sample issue - Certificate required', role: 'COORDINATOR', createdAt: new Date('2023-12-01') }] }
    ],
    'DONE': [
      { id: -10, className: 'BSc', session: '2023-2024', rollNumber: 'RS101', enrollmentNumber: 'EN2023010', status: 'DONE', isDummy: true, isCompleted: true, remarks: [{ text: 'Result completed successfully', role: 'RESULT_ADMIN', createdAt: new Date('2024-01-20') }] },
      { id: -11, className: 'BCom', session: '2023-2024', rollNumber: 'CM101', enrollmentNumber: 'EN2023011', status: 'DONE', isDummy: true, isCompleted: true, remarks: [{ text: 'Result published', role: 'RESULT_ADMIN', createdAt: new Date('2024-02-15') }] },
      { id: -12, className: 'MA', session: '2023-2024', rollNumber: 'MA101', enrollmentNumber: 'EN2023012', status: 'DONE', isDummy: true, isCompleted: true, remarks: [{ text: 'Final result declared', role: 'RESULT_ADMIN', createdAt: new Date('2024-03-01') }] }
    ],
    'IN_PROCESS': [
      { id: -20, className: 'BSc', session: '2023-2024', rollNumber: 'RS201', enrollmentNumber: 'EN2023020', status: 'IN_PROCESS', isDummy: true, remarks: [{ text: 'Processing in progress', role: 'RESULT_ADMIN', createdAt: new Date('2024-03-10') }] },
      { id: -21, className: 'BCom', session: '2023-2024', rollNumber: 'CM201', enrollmentNumber: 'EN2023021', status: 'IN_PROCESS', isDummy: true, remarks: [{ text: 'Marks verification ongoing', role: 'RESULT_ADMIN', createdAt: new Date('2024-03-12') }] }
    ],
    'OMR_NOT_RECEIVED': [
      { id: -30, className: 'BA', session: '2023-2024', rollNumber: 'AR301', enrollmentNumber: 'EN2023030', status: 'OMR_NOT_RECEIVED', isDummy: true, remarks: [{ text: 'Awaiting OMR sheets', role: 'COORDINATOR', createdAt: new Date('2024-03-15') }] },
      { id: -31, className: 'MCom', session: '2023-2024', rollNumber: 'MC301', enrollmentNumber: 'EN2023031', status: 'OMR_NOT_RECEIVED', isDummy: true, remarks: [{ text: 'OMR not yet received from center', role: 'COORDINATOR', createdAt: new Date('2024-03-18') }] }
    ]
  };

  return fallbackMap[status] || [];
}

export const returnResultWithRemark = async (req, res) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const { remark } = req.body;
    const result = await Result.findByPk(id, { transaction: tx });
    if (!result) {
      await tx.rollback();
      return res.status(404).json({ success: false, message: 'Result not found' });
    }

    await result.update({ isReturned: true, isCompleted: false }, { transaction: tx });
    await addRemark(result.id, remark || 'Returned for correction', 'RESULT_ADMIN', tx);
    await remarkService.addResultRemark(
      {
        resultId: result.id,
        sourceType: 'RESULT',
        remark: remark || 'Returned for correction',
        section: 'Issue'
      },
      tx
    );

    await tx.commit();

    const updated = await Result.findByPk(id, { include: includeRemarks });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    await tx.rollback();
    return res.status(500).json({
      success: false,
      message: 'Failed to return result',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

export const resubmitResult = async (req, res) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const { remark } = req.body;
    const result = await Result.findByPk(id, { transaction: tx });
    if (!result) {
      await tx.rollback();
      return res.status(404).json({ success: false, message: 'Result not found' });
    }

    await result.update({ isReturned: false, status: 'OMR Not Received' }, { transaction: tx });
    await addRemark(result.id, remark || 'Resubmitted after fixes', 'COORDINATOR', tx);
    await remarkService.addResultRemark(
      {
        resultId: result.id,
        sourceType: 'RESULT',
        remark: remark || 'Resubmitted after fixes',
        section: 'Process'
      },
      tx
    );

    await tx.commit();

    const updated = await Result.findByPk(id, { include: includeRemarks });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    await tx.rollback();
    return res.status(500).json({
      success: false,
      message: 'Failed to resubmit result',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

export const startProcessing = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await Result.findByPk(id);
    if (!result) {
      return res.status(404).json({ success: false, message: 'Result not found' });
    }

    await result.update({ status: 'Result In Process', isReturned: false });
    const updated = await Result.findByPk(id, { include: includeRemarks });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to start processing',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

export const markCompleted = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await Result.findByPk(id);
    if (!result) {
      return res.status(404).json({ success: false, message: 'Result not found' });
    }

    await result.update({ isCompleted: true });
    const updated = await Result.findByPk(id, { include: includeRemarks });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to mark completed',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Add a remark/issue to a result (used by both Issue Raising and Done Result Processing)
export const addRemarkToResult = async (req, res) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const { text, remark, role } = req.body;
    const cleanedText = String(text || remark || '').trim();
    const resolvedRole = role || 'RESULT_ADMIN';

    if (!id) {
      await tx.rollback();
      return res.status(400).json({ success: false, message: 'Result ID required' });
    }

    if (!cleanedText) {
      await tx.rollback();
      return res.status(400).json({ success: false, message: 'Remark text is required' });
    }

    const recordId = Number(id);

    // Use helper to find record in any model
    const { record, modelType } = await findRecordInAnyModel(recordId, tx);

    if (!record) {
      await tx.rollback();
      return res.status(404).json({ success: false, message: 'Record not found' });
    }

    const currentStatus = record.status;

    // 1. Create a ResultRemark entry (Primary history source for both flows)
    await remarkService.addResultRemark(
      {
        resultId: recordId,
        sourceType: modelType,
        remark: cleanedText,
        section: currentStatus === 'DONE' || currentStatus === 'Done Result' ? 'Process' : 'Issue'
      },
      tx
    );


    // 2. If it's a standard Result model, we also save to Remark table for consistency
    if (modelType === 'RESULT') {
      await db.Remark.create({
        resultId: recordId,
        text: cleanedText,
        role: resolvedRole
      }, { transaction: tx });
    }

    // 3. Update status to "Issues Raised" ONLY if it's not a Done -> Process move
    if (currentStatus !== 'DONE' && currentStatus !== 'Done Result') {
      record.status = 'Issues Raised';
      await record.save({ transaction: tx });
    }

    await tx.commit();
    return res.status(200).json({ success: true, message: 'Remark added successfully' });
  } catch (error) {
    if (tx) await tx.rollback();
    console.error('Add remark error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};



export const checkResult = async (req, res) => {
  try {
    const { rollNumber, enrollmentNumber } = req.query;

    if (!rollNumber && !enrollmentNumber) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide Roll Number or Enrollment Number' 
      });
    }

    const whereClause = {};
    if (rollNumber) whereClause.rollNumber = rollNumber;
    if (enrollmentNumber) whereClause.enrollmentNumber = enrollmentNumber;

    const result = await Result.findOne({
      where: whereClause,
      include: includeRemarks
    });

    if (!result) {
      return res.status(404).json({ 
        success: false, 
        message: 'Result not found for the provided details' 
      });
    }

    // Automatically detected type from database record
    return res.status(200).json({ 
      success: true, 
      data: result,
      type: result.type 
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to search result',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

export const getResultById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await Result.findByPk(id, {
      include: includeRemarks
    });

    if (!result) {
      return res.status(404).json({ 
        success: false, 
        message: 'Result not found' 
      });
    }

    return res.status(200).json({ 
      success: true, 
      data: result 
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch result',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Helper to find record in any of the 3 main models
const findRecordInAnyModel = async (id, tx) => {
  const numericId = Number(id);
  if (isNaN(numericId)) return { record: null, modelType: null };

  let record = await Result.findByPk(numericId, { transaction: tx });
  if (record) return { record, modelType: 'RESULT' };

  record = await db.OMRReceivedDetails.findByPk(numericId, { transaction: tx });
  if (record) return { record, modelType: 'OMR' };

  record = await db.CbcsOMRReceivedDetails.findByPk(numericId, { transaction: tx });
  if (record) return { record, modelType: 'CBCS_OMR' };

  return { record: null, modelType: null };
};

export const raiseIssue = async (req, res) => {
  try {
    const { id, remark } = req.body;
    console.log("📥 [raiseIssue] REQ BODY:", req.body);

    if (!id) return res.status(400).json({ success: false, message: 'ID is required' });

    await db.sequelize.transaction(async (tx) => {
      const { record, modelType } = await findRecordInAnyModel(id, tx);
      
      if (!record) {
        throw new Error('Record not found');
      }

      const issueStatus = (modelType === 'RESULT') ? 'ISSUE_RAISED' : 'Issue Raised';
      await record.update({ status: issueStatus }, { transaction: tx });
      
      const trimmedRemark = String(remark || 'Issue Raised').trim();
      const remarkData = { text: trimmedRemark, role: 'RESULT_CREATOR' };
      if (modelType === 'RESULT') remarkData.resultId = id;

      await Remark.create(remarkData, { transaction: tx });
      await remarkService.addResultRemark(
        {
          resultId: record.id,
          sourceType: modelType,
          remark: trimmedRemark,
          section: 'Issue'
        },
        tx
      );

    });

    return res.status(200).json({ success: true, message: 'Issue raised successfully' });
  } catch (error) {
    console.error("🔥 [raiseIssue] ERROR:", error);
    const status = error.message === 'Record not found' ? 404 : 500;
    return res.status(status).json({ 
      success: false, 
      message: error.message || 'Failed to raise issue', 
      details: error.message,
      stack: error.stack
    });
  }
};

export const resolveIssue = async (req, res) => {
  try {
    const { id, remark } = req.body;
    const resultId = id; 
    console.log("📥 [resolveIssue] REQ BODY:", req.body);

    if (!resultId) return res.status(400).json({ success: false, message: 'ID is required' });

    await db.sequelize.transaction(async (tx) => {
      const { record, modelType } = await findRecordInAnyModel(resultId, tx);
      
      if (!record) {
        throw new Error('Result not found');
      }

      const trimmedRemark = remark ? String(remark).trim() : "";
      // Ensure we have a valid remark to avoid notNull violations
      const finalRemarkText = trimmedRemark || "Issue Raised";
      
      console.log("Result ID:", resultId);
      console.log("Remark:", finalRemarkText);

      const currentStatus = String(record.status || '').trim().toLowerCase();
      // If already done, we don't move it back to issue
      if (currentStatus === 'done' || currentStatus === 'done result') return;

      // 1. Find courseId (Required for result_issues table)
      const courseName = record.courseName || record.className;
      const session = record.session;
      const course = await Course.findOne({
        where: { courseName, session },
        transaction: tx
      });

      // 2. Create ResultIssue entry (Ensure remark is NEVER null)
      const issuePayload = {
        courseId: course ? course.id : null,
        remark: finalRemarkText,
        status: 'Open'
      };
      if (modelType === 'RESULT') issuePayload.resultId = resultId;
      else if (modelType === 'OMR') issuePayload.omrReceivedId = resultId;
      else if (modelType === 'CBCS_OMR') issuePayload.cbcsOmrReceivedId = resultId;

      const issue = await ResultIssue.create(issuePayload, { transaction: tx });
      
      // 3. Move from process -> issue
      await record.update({ status: "Issues Raised" }, { transaction: tx });
      
      // 4. Add to Remark history sources
      const remarkData = {
        text: finalRemarkText,
        role: 'COORDINATOR',
        issueId: issue.id
      };
      if (modelType === 'RESULT') remarkData.resultId = resultId;

      await Remark.create(remarkData, { transaction: tx });
      
      // Essential: Add to ResultRemark which is our primary source for unified history
      await addResultRemark(
        {
          resultId: record.id,
          sourceType: modelType,
          remark: finalRemarkText,
          section: 'Issue'
        },
        tx
      );
    });

    return res.status(200).json({ success: true, message: 'Issue raised successfully' });
  } catch (error) {
    console.error("🔥 [resolveIssue] ERROR:", error);   
    const status = error.message === 'Result not found' ? 404 : 500;
    return res.status(status).json({ 
      success: false, 
      message: error.message || 'Failed to process result', 
      details: error.message,
      stack: error.stack
    });
  }
};


// Delete a result record (properly handles all 3 possible source tables)
export const deleteResult = async (req, res) => {
  const tx = await db.sequelize.transaction();
  try {
    const id = Number(req.params.id);
    if (!id || isNaN(id)) {
      await tx.rollback();
      return res.status(400).json({ success: false, message: 'Invalid result ID' });
    }

    // Use helper to find record in any of the 3 models
    const { record, modelType } = await findRecordInAnyModel(id, tx);

    if (!record) {
      await tx.rollback();
      return res.status(404).json({ success: false, message: 'Result record not found' });
    }

    console.log(`🗑️ Deleting ${modelType} record with ID: ${id}`);

    // 1. Delete associated ResultRemarks
    await ResultRemark.destroy({
      where: { resultId: id, sourceType: modelType },
      transaction: tx
    });

    // 2. Delete associated Remarks (if any)
    if (modelType === 'RESULT') {
      await Remark.destroy({
        where: { resultId: id },
        transaction: tx
      });
    }

    // 3. Delete associated ResultIssues
    const issueWhere = {};
    if (modelType === 'RESULT') issueWhere.resultId = id;
    else if (modelType === 'OMR') issueWhere.omrReceivedId = id;
    else if (modelType === 'CBCS_OMR') issueWhere.cbcsOmrReceivedId = id;
    
    await ResultIssue.destroy({
      where: issueWhere,
      transaction: tx
    });

    // 4. Finally delete the record itself
    await record.destroy({ transaction: tx });

    await tx.commit();
    return res.status(200).json({ success: true, message: 'Result deleted successfully' });
  } catch (error) {
    await tx.rollback();
    console.error('Delete result error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

