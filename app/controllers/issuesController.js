import db from '../models/index.js';

const { ResultIssue, course: Course, Remark } = db;

const includeIssueRemarks = [
  {
    model: Remark,
    as: 'remarks',
    attributes: ['id', 'text', 'role', 'createdAt'],
    required: false
  }
];

export const getAllIssues = async (req, res) => {
  try {
    const issues = await ResultIssue.findAll({
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'courseName', 'session']
        },
        ...includeIssueRemarks
      ],
      order: [['createdAt', 'DESC']]
    });

    return res.status(200).json({
      success: true,
      data: issues
    });
  } catch (error) {
    console.error('Get all issues error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch issues',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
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
      data: issue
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

    if (Object.keys(updateData).length > 0) {
      await issue.update(updateData);
    }

    // APPEND new remark to Remark history table (never overwrite)
    if (replyRemark && String(replyRemark).trim()) {
      await Remark.create({
        issueId: id,
        text: String(replyRemark).trim(),
        role: 'RESULT_ADMIN'
      });
    }

    // Fetch updated issue with course + full remarks history
    const updatedIssue = await ResultIssue.findByPk(id, {
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'courseName', 'session']
        },
        ...includeIssueRemarks
      ]
    });

    return res.status(200).json({
      success: true,
      message: 'Issue updated successfully',
      data: updatedIssue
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

    const issueWithCourse = await ResultIssue.findByPk(issue.id, {
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'courseName', 'session']
        },
        ...includeIssueRemarks
      ]
    });

    return res.status(201).json({
      success: true,
      message: 'Issue created successfully',
      data: issueWithCourse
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