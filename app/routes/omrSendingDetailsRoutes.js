import express from 'express';
import {
  addOMRSendingDetails,
  getAllOMRSendingDetails,
  updateOMRSendingDetails,
  deleteOMRSendingDetails,bulkAddCourses
} from '../controllers/omrDetailsController.js';

const router = express.Router();

// Routes
router.post('/omr_sending_detail', addOMRSendingDetails);
router.get('/omr_sending_detail', getAllOMRSendingDetails);
router.put('/omr_sending_detail/:id', updateOMRSendingDetails);
router.delete('/omr_sending_detail/:id', deleteOMRSendingDetails);
router.post('/courses/bulk', bulkAddCourses);

export default router;