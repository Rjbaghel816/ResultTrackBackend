import express from 'express';
import multer from 'multer';
import {
  addOMRSendingDetails,
  getAllOMRSendingDetails,
  updateOMRSendingDetails,
  deleteOMRSendingDetails,bulkAddCourses
} from '../controllers/omrDetailsController.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// Routes
router.post('/omr_sending_detail', addOMRSendingDetails);
router.get('/omr_sending_detail', getAllOMRSendingDetails);
router.put('/omr_sending_detail/:id', updateOMRSendingDetails);
router.delete('/omr_sending_detail/:id', deleteOMRSendingDetails);
router.post('/courses/bulk', upload.single('file'), bulkAddCourses);

export default router;