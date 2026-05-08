import db from '../models/index.js';

const { Cbcscourse: CbcsCourse } = db;

// Add a new course
export const CbcsaddCourse = async (req, res) => {
  try {
    const { courseName, session, date } = req.body;
    const newCourse = await CbcsCourse.create({ courseName, session, date });
    return res.status(201).json({ error: false, data: newCourse });
  } catch (err) {
    return res.statsus(500).json({ error: true, message: err.message });
  }s
};
  
export const CbcsgetAllCourses = async (req, res) => {
  try {
    const courses = await CbcsCourse.findAll();
    return res.status(200).json({ error: false, data: courses });
  } catch (err) {
    return res.status(500).json({ error: true, message: err.message });
  }
};
  
export const CbcsupdateCourseStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const updatedCourse = await CbcsCourse.update({ status }, { where: { id } });
    if (!updatedCourse[0]) {
      return res.status(404).json({ error: true, message: 'Course not found' });
    }
    return res.status(200).json({ error: false, message: 'Course status updated' });
  } catch (err) {
    return res.status(500).json({ error: true, message: err.message });
  }
};
  
export const CbcsdeleteCourse = async (req, res) => {
  const tx = await db.sequelize.transaction();
  try {
    const courseId = Number(req.params.id);

    console.log("DELETE REQUEST ID (CBCS):", courseId);
    console.log("Connected DB:", process.env.DB_NAME);

    if (!courseId) {
      await tx.rollback();
      return res.status(400).json({
        success: false,
        message: "Invalid course ID"
      });
    }

    // Step A: Check if exists
    const [rows] = await db.sequelize.query(
      "SELECT * FROM Cbcscourses WHERE id = ?",
      { replacements: [courseId], transaction: tx }
    );

    console.log("FOUND ROWS (CBCS):", rows);

    if (!rows || rows.length === 0) {
      await tx.rollback();
      return res.status(404).json({
        success: false,
        message: "Course not found in DB"
      });
    }

    const courseName = rows[0].courseName;
    const session = rows[0].session;

    // Delete related CBCS OMR Sending Details
    if (courseName && session) {
      if (db.CbcsomrSendingDetails) {
        await db.CbcsomrSendingDetails.destroy({
          where: { courseName, session },
          transaction: tx
        });
      }
    }

    // Step B: Delete
    const [result] = await db.sequelize.query(
      "DELETE FROM Cbcscourses WHERE id = ?",
      { replacements: [courseId], transaction: tx }
    );

    console.log("DELETE RESULT (CBCS):", result);

    // Step C: Validate delete
    const affectedRows = result?.affectedRows !== undefined ? result.affectedRows : (Array.isArray(result) ? result.length : result);
    
    if (affectedRows === 0) {
      await tx.rollback();
      return res.status(500).json({
        success: false,
        message: "Delete failed"
      });
    }

    await tx.commit();
    
    // Step D: SUCCESS (ONLY HERE)
    return res.json({ 
      success: true, 
      message: "Course deleted successfully"
    });
  } catch (err) {
    await tx.rollback();
    console.error('Cascade delete error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};