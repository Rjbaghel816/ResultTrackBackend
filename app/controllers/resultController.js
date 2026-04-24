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
    console.log('Fetching all records from omr_received_details...');
    
    // RAW QUERY TEST: Verify database accessibility directly
    try {
      const [rawResults] = await db.sequelize.query('SELECT * FROM omr_received_details LIMIT 1');
      console.log('✅ Raw SQL Test Success. Sample row:', rawResults[0]);
    } catch (rawError) {
      console.error('❌ Raw SQL Test Failed:', rawError.message);
    }

    // Safety check: ensure Remark model is available in db
    const include = db.Remark ? [
      {
        model: db.Remark,
        as: 'remarks',
        attributes: ['id', 'text', 'role', 'createdAt'],
        required: false
      }
    ] : [];

    const results = await db.OMRReceivedDetails.findAll({
      include: include,
      order: [['createdAt', 'DESC']]
    });

    console.log(`Successfully fetched ${results.length} records.`);
    return res.status(200).json({ success: true, data: results });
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

export const raiseIssue = async (req, res) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id, remark } = req.body;
    
    // Try finding in different models
    let record = await Result.findByPk(id, { transaction: tx });
    let modelType = 'RESULT';

    if (!record) {
      record = await db.OMRReceivedDetails.findByPk(id, { transaction: tx });
      modelType = 'OMR';
    }
    if (!record) {
      record = await db.CbcsOMRReceivedDetails.findByPk(id, { transaction: tx });
      modelType = 'CBCS_OMR';
    }
    
    if (!record) {
      await tx.rollback();
      return res.status(404).json({ success: false, message: 'Record not found' });
    }

    await record.update({ status: 'Issue Raised' }, { transaction: tx });
    
    // Create remark with correct foreign key
    const remarkData = { text: String(remark).trim(), role: 'RESULT_CREATOR' };
    if (modelType === 'RESULT') remarkData.resultId = id;
    else if (modelType === 'OMR') remarkData.omrReceivedId = id;
    else if (modelType === 'CBCS_OMR') remarkData.cbcsOmrReceivedId = id;

    await Remark.create(remarkData, { transaction: tx });
    await tx.commit();

    return res.status(200).json({ success: true, message: 'Issue raised successfully' });
  } catch (error) {
    await tx.rollback();
    return res.status(500).json({ success: false, message: 'Failed to raise issue', details: error.message });
  }
};

export const resolveIssue = async (req, res) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id, remark } = req.body;
    
    let record = await Result.findByPk(id, { transaction: tx });
    let modelType = 'RESULT';

    if (!record) {
      record = await db.OMRReceivedDetails.findByPk(id, { transaction: tx });
      modelType = 'OMR';
    }
    if (!record) {
      record = await db.CbcsOMRReceivedDetails.findByPk(id, { transaction: tx });
      modelType = 'CBCS_OMR';
    }
    
    if (!record) {
      await tx.rollback();
      return res.status(404).json({ success: false, message: 'Record not found' });
    }

    // After resolve, move back to Processing (for OMR) or Resolved (for Result)
    const nextStatus = (modelType === 'RESULT') ? 'Resolved' : 'Processing';
    await record.update({ status: nextStatus }, { transaction: tx });
    
    const remarkData = { text: remark || 'Issue Resolved', role: 'RESULT_ADMIN' };
    if (modelType === 'RESULT') remarkData.resultId = id;
    else if (modelType === 'OMR') remarkData.omrReceivedId = id;
    else if (modelType === 'CBCS_OMR') remarkData.cbcsOmrReceivedId = id;

    await Remark.create(remarkData, { transaction: tx });
    await tx.commit();

    return res.status(200).json({ success: true, message: 'Issue resolved successfully' });
  } catch (error) {
    await tx.rollback();
    return res.status(500).json({ success: false, message: 'Failed to resolve issue', details: error.message });
  }
};
