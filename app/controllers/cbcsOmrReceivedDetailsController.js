import db from '../models/index.js';

// Destructure with same names as exported from models/index.js
const { CbcsOMRReceivedDetails, CbcsomrSendingDetails } = db;


// Add OMR Received Details
export const CbcsaddOMRReceivedDetails = async (req, res) => {
  try {
    const { courseName, session, receivedDate, status } = req.body;

    // ✅ Foreign key dependency ko hata kar direct courseName & session use kiya
    const newDetails = await db.CbcsOMRReceivedDetails.create({
      courseName, 
      session, 
      omrReceivedDate: receivedDate, 
      status: status || 'Received'
    });

    return res.status(201).json({
      error: false,
      data: newDetails,
      message: 'OMR details added successfully'
    });

  } catch (err) {
    console.error('Error adding OMR details:', err.stack);
    return res.status(500).json({
      error: true,
      message: 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// Get All OMR Received Details
export const CbcsgetAllOMRReceivedDetails = async (req, res) => {
  try {
    const details = await CbcsOMRReceivedDetails.findAll({
      order: [['createdAt', 'DESC']] // ✅ Fetch without joining omrSendingDetails
    });

    return res.status(200).json({
      error: false,
      data: details,
      count: details.length
    });

  } catch (err) {
    console.error('🔥 Error fetching OMR details:', err);
    return res.status(500).json({
      error: true,
      message: 'Internal server error',
      details: err.message
    });
  }
};

// Update OMR Received Details
export const CbcsupdateOMRReceivedDetails = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if record exists
    const existingDetails = await CbcsOMRReceivedDetails.findByPk(id);
    if (!existingDetails) {
      return res.status(404).json({
        error: true,
        message: 'OMR details not found'
      });
    }

    // Update record
    await existingDetails.update(req.body);

    return res.status(200).json({
      error: false,
      data: existingDetails,
      message: 'OMR details updated successfully'
    });

  } catch (err) {
    console.error('Error updating OMR details:', err.stack);
    return res.status(500).json({
      error: true,
      message: 'Internal server error'
    });
  }
};

// Delete OMR Received Details
export const CbcsdeleteOMRReceivedDetails = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if record exists
    const existingDetails = await CbcsOMRReceivedDetails.findByPk(id);
    if (!existingDetails) {
      return res.status(404).json({
        error: true,
        message: 'OMR details not found'
      });
    }

    // Soft delete
    await existingDetails.destroy();

    return res.status(200).json({
      error: false,
      message: 'OMR details deleted successfully'
    });

  } catch (err) {
    console.error('Error deleting OMR details:', err.stack);
    return res.status(500).json({
      error: true,
      message: 'Internal server error'
    });
  }
};

// Mark multiple records as Done Result
export const CbcsmarkAsDoneResult = async (req, res) => {
  try {
    const { ids } = req.body;
    
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        error: true,
        message: 'Please provide at least one record ID'
      });
    }

    // Update all selected records to "Done Result" status
    const [updatedCount] = await CbcsOMRReceivedDetails.update(
      { status: 'Done Result' },
      { where: { id: ids } }
    );

    return res.status(200).json({
      error: false,
      message: `${updatedCount} record(s) marked as Done Result successfully`,
      updatedCount
    });

  } catch (err) {
    console.error('Error marking records as Done Result:', err.stack);
    return res.status(500).json({
      error: true,
      message: 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

export default {
  CbcsaddOMRReceivedDetails,
  CbcsgetAllOMRReceivedDetails,
  CbcsupdateOMRReceivedDetails,
  CbcsdeleteOMRReceivedDetails,
  CbcsmarkAsDoneResult
};
