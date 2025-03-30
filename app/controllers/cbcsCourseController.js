import db from '../models/index.js';

const { Cbcscourse: CbcsCourse } = db;

// Add a new course
export const CbcsaddCourse = async (req, res) => {
  try {
    const { courseName, session, date } = req.body;
    const newCourse = await CbcsCourse.create({ courseName, session, date });
    return res.status(201).json({ error: false, data: newCourse });
  } catch (err) {
    return res.status(500).json({ error: true, message: err.message });
  }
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
  try {
    const { id } = req.params;
    const deletedCourse = await CbcsCourse.destroy({ where: { id } });
    if (!deletedCourse) {
      return res.status(404).json({ error: true, message: 'Course not found' });
    }
    return res.status(200).json({ error: false, message: 'Course deleted' });
  } catch (err) {
    return res.status(500).json({ error: true, message: err.message });
  }
};