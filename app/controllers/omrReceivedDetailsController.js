import db from '../models/index.js';

const { omrReceivedDetails: OMRReceivedDetails, course: Course } = db;

// Add OMR Received Details
export const addOMRReceivedDetails = async (req, res) => {
  try {
    const { courseName, session, receivedDate, status } = req.body;

    // Check if course exists
    const course = await Course.findOne({ where: { courseName, session } });
    if (!course) {
      return res.status(404).json({ 
        error: true, 
        message: 'Course not found' 
      });
    }

    // Create new record
    const newDetails = await OMRReceivedDetails.create({
      courseId: course.id,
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
    console.error('Error adding OMR details:', err);
    return res.status(500).json({
      error: true,
      message: 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// Get All OMR Received Details
export const getAllOMRReceivedDetails = async (req, res) => {
  try {
    const details = await OMRReceivedDetails.findAll({
      include: {
        model: Course,
        as: 'course',
        attributes: ['courseName', 'session', 'date']
      },
      order: [['createdAt', 'DESC']]
    });

    return res.status(200).json({
      error: false,
      data: details,
      count: details.length
    });

  } catch (err) {
    console.error('Error fetching OMR details:', err);
    return res.status(500).json({
      error: true,
      message: 'Internal server error'
    });
  }
};

// Update OMR Received Details
export const updateOMRReceivedDetails = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if record exists
    const existingDetails = await OMRReceivedDetails.findByPk(id);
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
    console.error('Error updating OMR details:', err);
    return res.status(500).json({
      error: true,
      message: 'Internal server error'
    });
  }
};

// Delete OMR Received Details
export const deleteOMRReceivedDetails = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if record exists
    const existingDetails = await OMRReceivedDetails.findByPk(id);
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
    console.error('Error deleting OMR details:', err);
    return res.status(500).json({
      error: true,
      message: 'Internal server error'
    });
  }
};

export default {
  addOMRReceivedDetails,
  getAllOMRReceivedDetails,
  updateOMRReceivedDetails,
  deleteOMRReceivedDetails
};