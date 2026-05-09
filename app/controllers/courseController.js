import db from '../models/index.js';
import * as xlsx from 'xlsx';

const { course: Course, omrSendingDetails: OMRSendingDetails } = db;

// Add a single course
export const addCourse = async (req, res) => {
  try {
    const { courseName, session, date } = req.body;
    const newCourse = await Course.create({ courseName, session, date });
    return res.status(201).json({ error: false, data: newCourse });
  } catch (err) {
    return res.status(500).json({ error: true, message: err.message });
  }
};

// Get all courses
export const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.findAll();
    return res.status(200).json({ error: false, data: courses });
  } catch (err) {
    return res.status(500).json({ error: true, message: err.message });
  }
};

// Update course status
export const updateCourseStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const updatedCourse = await Course.update({ status }, { where: { id } });
    if (!updatedCourse[0]) {
      return res.status(404).json({ error: true, message: 'Course not found' });
    }
    return res.status(200).json({ error: false, message: 'Course status updated' });
  } catch (err) {
    return res.status(500).json({ error: true, message: err.message });
  }
};

// DELETE course – FIXED: no cascade to OMR tables
export const deleteCourse = async (req, res) => {
  const tx = await db.sequelize.transaction();
  try {
    const courseId = Number(req.params.id);

    if (!courseId) {
      await tx.rollback();
      return res.status(400).json({
        success: false,
        message: "Invalid course ID"
      });
    }

    // Check standard courses table
    let course = await Course.findByPk(courseId, { transaction: tx });
    let targetTable = "courses";

    // If not found, check CBCS courses table
    if (!course && db.Cbcscourse) {
      course = await db.Cbcscourse.findByPk(courseId, { transaction: tx });
      targetTable = "Cbcscourses";
    }

    if (!course) {
      await tx.rollback();
      return res.status(404).json({
        success: false,
        message: "Course not found in any course table"
      });
    }

    // Delete from the correct table
    const [result] = await db.sequelize.query(
      `DELETE FROM ${targetTable} WHERE id = ?`,
      { replacements: [courseId], transaction: tx }
    );

    const affectedRows = result?.affectedRows ?? 0;

    if (affectedRows === 0) {
      await tx.rollback();
      return res.status(500).json({
        success: false,
        message: "Delete failed – no rows affected"
      });
    }

    await tx.commit();

    return res.json({
      success: true,
      message: "Course deleted successfully"
    });
  } catch (err) {
    await tx.rollback();
    console.error('Delete course error:', err);
    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Bulk add courses
export const bulkAddCourses = async (req, res) => {
  try {
    let coursesData = [];

    // Check if file is uploaded
    if (req.file) {
      const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      
      // Get raw data as array of arrays (no headers), use raw: false to get formatted text
      const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });

      coursesData = rows
        .filter(row => row.length >= 3 && row[0] && row[1] && row[2]) // Ignore empty or incomplete rows
        .map(row => ({
          courseName: String(row[0]).trim(),
          session: String(row[1]).trim(),
          date: String(row[2]).trim()
        }));
    } else {
      coursesData = req.body;
    }

    if (!Array.isArray(coursesData) || coursesData.length === 0) {
      return res.status(400).json({
        error: true,
        message: 'No valid course data found'
      });
    }

    const result = await db.sequelize.transaction(async (t) =>
      await Course.bulkCreate(coursesData, {
        transaction: t,
        validate: false,
        returning: true
      })
    );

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


// Add OMR sending details
export const addOMRSendingDetails = async (req, res) => {
  try {
    const { courseName, session, sendingDate } = req.body;

    const course = await Course.findOne({ where: { courseName, session } });
    if (!course) {
      return res.status(404).json({ error: true, message: 'Course not found' });
    }

    const newOMRSendingDetails = await OMRSendingDetails.create({
      courseId: course.id,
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

// Get all OMR sending details
export const getAllOMRSendingDetails = async (req, res) => {
  try {
    const details = await OMRSendingDetails.findAll({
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
    console.error('Get OMR details error:', err);
    return res.status(500).json({
      error: true,
      message: 'Failed to fetch OMR details'
    });
  }
};

// Update OMR sending details
export const updateOMRSendingDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const { sendingDate, status } = req.body;

    const existingDetails = await OMRSendingDetails.findByPk(id);
    if (!existingDetails) {
      return res.status(404).json({
        error: true,
        message: 'OMR Sending Details not found'
      });
    }

    await OMRSendingDetails.update(
      {
        omrSendingDate: sendingDate,
        status,
        updatedAt: new Date()
      },
      {
        where: { id },
        returning: true,
        individualHooks: true
      }
    );

    const updatedDetails = await OMRSendingDetails.findByPk(id);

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

// Delete OMR sending details
export const deleteOMRSendingDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const existingDetails = await OMRSendingDetails.findByPk(id);
    if (!existingDetails) {
      return res.status(404).json({
        error: true,
        message: 'OMR Sending Details not found'
      });
    }

    await OMRSendingDetails.destroy({
      where: { id },
      force: true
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

// Default export (if you need to use it in routes with the object)
export default {
  addCourse,
  getAllCourses,
  updateCourseStatus,
  deleteCourse,
  bulkAddCourses,
  addOMRSendingDetails,
  getAllOMRSendingDetails,
  updateOMRSendingDetails,
  deleteOMRSendingDetails
};