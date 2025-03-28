import db from '../models/index.js';

const { course: Course } = db;

// Add a new course
export const addCourse = async (req, res) => {
  try {
    const { courseName, session, date } = req.body;
    const newCourse = await Course.create({ courseName, session, date });
    return res.status(201).json({ error: false, data: newCourse });
  } catch (err) {
    return res.status(500).json({ error: true, message: err.message });
  }
};
  
export const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.findAll();
    return res.status(200).json({ error: false, data: courses });
  } catch (err) {
    return res.status(500).json({ error: true, message: err.message });
  }
};
  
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
  
export const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedCourse = await Course.destroy({ where: { id } });
    if (!deletedCourse) {
      return res.status(404).json({ error: true, message: 'Course not found' });
    }
    return res.status(200).json({ error: false, message: 'Course deleted' });
  } catch (err) {
    return res.status(500).json({ error: true, message: err.message });
  }
};