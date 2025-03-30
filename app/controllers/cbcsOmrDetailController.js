import db from '../models/index.js';

const { CbcsomrSendingDetails: CbcsOMRSendingDetails, Cbcscourse: CbcsCourse } = db;

// ✅ Bulk Add Courses
export const CbcsbulkAddCourses = async (req, res) => {
  try {
    const coursesData = req.body;

    // Validate input is an array
    if (!Array.isArray(coursesData)) {
      return res.status(400).json({
        error: true,
        message: 'Expected an array of courses'
      });
    }

    // Validate each course has required fields
    const invalidCourses = coursesData.filter(course =>
      !course.courseName || !course.session || !course.date
    );

    if (invalidCourses.length > 0) {
      return res.status(400).json({
        error: true,
        message: 'All courses must have courseName, session, and date',
        invalidCourses
      });
    }

    // Use transaction for atomic operations
    const result = await db.sequelize.transaction(async (t) => await CbcsCourse.bulkCreate(coursesData, {
      transaction: t,
      validate: true, // Ensure validation runs for each record
      returning: true
    }));

    return res.status(201).json({
      error: false,
      data: result,
      message: `Successfully added ${coursesData.length} courses`
    });

  } catch (err) {
    console.error('Bulk courses error:', err);
    return res.status(500).json({
      error: true,
      message: 'Failed to add courses',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// ✅ Add OMR Sending Details
export const CbcsaddOMRSendingDetails = async (req, res) => {
  try {
    const { courseName, session, sendingDate } = req.body;

    // Find course by courseName and session
    const course = await CbcsCourse.findOne({ where: { courseName, session } });
    if (!course) {
      return res.status(404).json({ error: true, message: 'Course not found' });
    }

    // Create OMR Sending Details
    const newOMRSendingDetails = await CbcsOMRSendingDetails.create({
      courseId: course.id, // Adding reference to course
      courseName,
      session,
      omrSendingDate: sendingDate
    });

    return res.status(201).json({
      error: false,
      data: newOMRSendingDetails,
      message: 'OMR details added successfully'
    });
  } catch (err) {
    console.error('Add OMR details error:', err);
    return res.status(500).json({
      error: true,
      message: 'Failed to add OMR details',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// ✅ Get All OMR Sending Details (with course association)
export const CbcsgetAllOMRSendingDetails = async (req, res) => {
  try {
    const details = await CbcsOMRSendingDetails.findAll({
      include: {
        model: CbcsCourse,
        as: 'Cbcscourse', // ✅ Correct alias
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
    console.error('Get OMR details error:', err);
    return res.status(500).json({
      error: true,
      message: 'Failed to fetch OMR details'
    });
  }
};

// ✅ Update OMR Sending Details
export const CbcsupdateOMRSendingDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const { sendingDate, status } = req.body;

    // Check if OMR Sending Details exist
    const existingDetails = await CbcsOMRSendingDetails.findByPk(id);
    if (!existingDetails) {
      return res.status(404).json({
        error: true,
        message: 'OMR Sending Details not found'
      });
    }

    // Update details
    await CbcsOMRSendingDetails.update(
      {
        omrSendingDate: sendingDate,
        status,
        updatedAt: new Date() // Explicitly set update timestamp
      },
      {
        where: { id },
        returning: true,
        individualHooks: true
      }
    );

    // Fetch updated record
    const updatedDetails = await CbcsOMRSendingDetails.findByPk(id);

    return res.status(200).json({
      error: false,
      data: updatedDetails,
      message: 'OMR Sending Details updated successfully'
    });
  } catch (err) {
    console.error('Update OMR details error:', err);
    return res.status(500).json({
      error: true,
      message: 'Failed to update OMR details'
    });
  }
};

// ✅ Delete OMR Sending Details
export const CbcsdeleteOMRSendingDetails = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if OMR Sending Details exist
    const existingDetails = await CbcsOMRSendingDetails.findByPk(id);
    if (!existingDetails) {
      return res.status(404).json({
        error: true,
        message: 'OMR Sending Details not found'
      });
    }

    // Delete details
    await CbcsOMRSendingDetails.destroy({
      where: { id },
      force: true // For hard delete (if using paranoid)
    });

    return res.status(200).json({
      error: false,
      message: 'OMR Sending Details deleted successfully',
      deletedDetails: existingDetails
    });
  } catch (err) {
    console.error('Delete OMR details error:', err);
    return res.status(500).json({
      error: true,
      message: 'Failed to delete OMR details'
    });
  }
};

export default {
  CbcsbulkAddCourses,
  CbcsaddOMRSendingDetails,
  CbcsgetAllOMRSendingDetails,
  CbcsupdateOMRSendingDetails,
  CbcsdeleteOMRSendingDetails
};