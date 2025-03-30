import express from 'express';
import { CbcsaddCourse, CbcsgetAllCourses, CbcsupdateCourseStatus, CbcsdeleteCourse } from '../controllers/cbcsCourseController.js';

const router = express.Router();

router.post('/Cbcscourses', CbcsaddCourse);
router.get('/Cbcscourses', CbcsgetAllCourses);
router.put('/Cbcscourses/:id', CbcsupdateCourseStatus);
router.delete('/Cbcscourses/:id', CbcsdeleteCourse);

export default router;