import db from '../models/index.js';

const { Result, Remark } = db;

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
    const results = await Result.findAll({
      include: includeRemarks,
      order: orderByOldest
    });
    return res.status(200).json({ success: true, data: results });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch results',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

export const getResultAdminDashboard = async (_req, res) => {
  try {
    const [pending, inProgress, returned] = await Promise.all([
      Result.findAll({
        where: { status: 'OMR Not Received', isReturned: false, isCompleted: false },
        include: includeRemarks,
        order: orderByOldest
      }),
      Result.findAll({
        where: { status: 'Result In Process', isReturned: false, isCompleted: false },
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

export const addRemarkToResult = async (req, res) => {
  try {
    const { id } = req.params;
    const { text, role } = req.body;
    const result = await Result.findByPk(id);
    if (!result) {
      return res.status(404).json({ success: false, message: 'Result not found' });
    }
    if (!text || !role) {
      return res.status(400).json({ success: false, message: 'text and role are required' });
    }
    if (!['COORDINATOR', 'RESULT_ADMIN'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }

    await Remark.create({ resultId: id, text: String(text).trim(), role });
    const updated = await Result.findByPk(id, { include: includeRemarks });
    return res.status(201).json({ success: true, data: updated });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to append remark',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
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
