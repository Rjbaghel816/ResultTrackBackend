import db from '../models/index.js';
import * as remarkService from '../services/remarkService.js';

const { ResultIssue, ResultRemark, course: Course, Remark, Result } = db;

const includeIssueRemarks = [
  {
    model: Remark,
    as: 'remarks',
    attributes: ['id', 'text', 'role', 'createdAt'],
    required: false
  }
];

/**
 * Identify the source result record for an issue
 */
const getIssueSource = (issue) => {
  if (issue?.resultId) return { resultId: Number(issue.resultId), sourceType: 'RESULT' };
  if (issue?.omrReceivedId) return { resultId: Number(issue.omrReceivedId), sourceType: 'OMR' };
  if (issue?.cbcsOmrReceivedId) return { resultId: Number(issue.cbcsOmrReceivedId), sourceType: 'CBCS_OMR' };
  return { resultId: null, sourceType: null };
};



export const getAllIssues = async (req, res) => {
  try {
    const { ResultIssue, course: Course, Remark, Result } = db;
    
    console.log("🔍 Fetching issues with Course include...");
    console.log("🛠️ ResultIssue Model:", !!ResultIssue);
    console.log("🛠️ Course Model:", !!Course);

    // Include Course for course/session data (issues are linked via courseId)
    const issues = await ResultIssue.findAll({
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'courseName', 'session']
        },
        {
          model: Result,
          as: 'result',
          attributes: ['id', ['className', 'course'], 'session']
        },
        {
          model: db.OMRReceivedDetails,
          as: 'omrDetail',
          attributes: ['id', 'courseName', 'session'],
          required: false
        },
        {
          model: db.CbcsOMRReceivedDetails,
          as: 'cbcsOmrDetail',
          attributes: ['id', 'courseName', 'session'],
          required: false
        },
        {
          model: Remark,
          as: 'remarks',
          attributes: ['id', 'text', 'role', 'createdAt'],
          required: false
        }

      ],
      order: [['createdAt', 'DESC']]
    });

    // DIAGNOSTIC: Log sample issue to verify structure
    if (issues.length > 0) {
      console.log("📋 Sample Issue Data:", JSON.stringify(issues[0], null, 2));
    }
    console.log("✅ Fetched issues count:", issues.length);

    const issuesWithDisplayFields = await Promise.all(issues.map(async (issue) => {
      const source = getIssueSource(issue);
      const plain = await remarkService.withIssueRemarkHistory(issue);


      return {
        ...plain,
        courseName:
          plain.course?.courseName ||
          plain.result?.course ||
          plain.omrDetail?.courseName ||
          plain.cbcsOmrDetail?.courseName ||
          plain.courseName ||
          null,
        session:
          plain.course?.session ||
          plain.result?.session ||
          plain.omrDetail?.session ||
          plain.cbcsOmrDetail?.session ||
          plain.session ||
          null,
      };

    }));

    return res.status(200).json({
      success: true,
      data: issuesWithDisplayFields
    });
  } catch (error) {
    console.error("❌ CRITICAL ERROR in getAllIssues:", error.message);
    console.error(error.stack);
    return res.status(500).json({
      success: false,
      message: 'Server Error fetching issues',
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// Get single issue by ID
export const getIssueById = async (req, res) => {
  try {
    const { id } = req.params;

    const issue = await ResultIssue.findByPk(id, {
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'courseName', 'session']
        },
        {
          model: Result,
          as: 'result',
          attributes: ['id', ['className', 'course'], 'session']
        },
        ...includeIssueRemarks
      ]
    });

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: await remarkService.withIssueRemarkHistory(issue)
    });

  } catch (error) {
    console.error('Get issue by ID error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch issue',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Update issue (reply and resolve) - APPENDS new remark to history, never overwrites
export const updateIssue = async (req, res) => {
  try {
    const { id } = req.params;
    const { replyRemark, status } = req.body;

    const issue = await ResultIssue.findByPk(id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found'
      });
    }

    // Update status if provided
    const updateData = {};
    if (status !== undefined) {
      if (!['Pending', 'Resolved'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid status. Must be Pending or Resolved'
        });
      }
      updateData.status = status;
    }

    // ALWAYS update replyRemark field for backward compat (latest remark)
    if (replyRemark !== undefined) {
      updateData.replyRemark = replyRemark;
    }

    const trimmedReplyRemark = replyRemark ? String(replyRemark).trim() : '';

    if (Object.keys(updateData).length > 0) {
      await issue.update(updateData);
    }

    // APPEND new remark to Remark history table (never overwrite)
    const source = getIssueSource(issue);

    if (trimmedReplyRemark) {
      await Remark.create({
        issueId: id,
        text: trimmedReplyRemark,
        role: 'RESULT_ADMIN'
      });
      await remarkService.addResultRemark(
        {
          resultId: source.resultId,
          sourceType: source.sourceType,
          remark: trimmedReplyRemark,
          section: status === 'Resolved' ? 'Resolved' : 'Issue'
        }
      );

    }

    // Move linked record back to process on resolve (issue -> process only).
    if (status === 'Resolved' && trimmedReplyRemark) {
      let linkedRecord = null;
      let linkedResultId = null;

      if (issue.resultId) {
        linkedRecord = await Result.findByPk(issue.resultId);
        linkedResultId = issue.resultId;
      } else if (issue.omrReceivedId && db.OMRReceivedDetails) {
        linkedRecord = await db.OMRReceivedDetails.findByPk(issue.omrReceivedId);
      } else if (issue.cbcsOmrReceivedId && db.CbcsOMRReceivedDetails) {
        linkedRecord = await db.CbcsOMRReceivedDetails.findByPk(issue.cbcsOmrReceivedId);
      }

      if (linkedRecord) {
        const currentStatus = String(linkedRecord.status || '').trim().toLowerCase();
        if (currentStatus !== 'done' && !currentStatus.includes('done')) {
          await linkedRecord.update({ status: 'process' });
        }
      }

      await Remark.create({
        issueId: id,
        ...(linkedResultId ? { resultId: linkedResultId } : {}),
        text: trimmedReplyRemark,
        role: 'RESULT_ADMIN'
      });
    }

    // Fetch updated issue with result + full remarks history
    const updatedIssue = await ResultIssue.findByPk(id, {
      include: [
        {
          model: Result,
          as: 'result',
          attributes: [['className', 'course'], 'session']
        },
        ...includeIssueRemarks
      ]
    });

    return res.status(200).json({
      success: true,
      message: 'Issue updated successfully',
      data: await remarkService.withIssueRemarkHistory(updatedIssue)
    });

  } catch (error) {
    console.error('Update issue error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update issue',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Create new issue - also stores initial remark in history
export const createIssue = async (req, res) => {
  try {
    const { courseId, remark, status } = req.body;

    if (!courseId || !remark) {
      return res.status(400).json({
        success: false,
        message: 'courseId and remark are required'
      });
    }

    const issue = await ResultIssue.create({
      courseId,
      remark,
      replyRemark: null,
      status: status || 'Pending'
    });

    // Store initial remark in history table
    await Remark.create({
      issueId: issue.id,
      text: String(remark).trim(),
      role: 'COORDINATOR'
    });

    // Also store in ResultRemark for unified history (matching other flows)
    const source = getIssueSource(issue);
    if (source.resultId && source.sourceType) {
      await remarkService.addResultRemark({
        resultId: source.resultId,
        sourceType: source.sourceType,
        remark: String(remark).trim(),
        section: 'Issue'
      });
    }



    const issueWithResult = await ResultIssue.findByPk(issue.id, {
      include: [
        {
          model: Result,
          as: 'result',
          attributes: [['className', 'course'], 'session']
        },
        ...includeIssueRemarks
      ]
    });

    return res.status(201).json({
      success: true,
      message: 'Issue created successfully',
      data: await remarkService.withIssueRemarkHistory(issueWithResult)
    });

  } catch (error) {
    console.error('Create issue error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create issue',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Delete issue
export const deleteIssue = async (req, res) => {
  try {
    const { id } = req.params;

    const issue = await ResultIssue.findByPk(id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found'
      });
    }

    await issue.destroy();

    return res.status(200).json({
      success: true,
      message: 'Issue deleted successfully'
    });
  } catch (error) {
    console.error('Delete issue error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete issue',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};