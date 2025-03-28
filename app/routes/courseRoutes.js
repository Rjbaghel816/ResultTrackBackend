import express from 'express';
import { addCourse, getAllCourses, updateCourseStatus, deleteCourse } from '../controllers/courseController.js';

const router = express.Router();

router.post('/courses', addCourse);
router.get('/courses', getAllCourses);
router.put('/courses/:id', updateCourseStatus);
router.delete('/courses/:id', deleteCourse);

export default router;