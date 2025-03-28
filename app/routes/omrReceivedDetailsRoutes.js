import express from 'express';
import {
  addOMRReceivedDetails,
  getAllOMRReceivedDetails,
  updateOMRReceivedDetails,
  deleteOMRReceivedDetails
} from '../controllers/omrReceivedDetailsController.js';

const router = express.Router();

// Routes
router.post('/omr_received_detail', addOMRReceivedDetails);
router.get('/omr_received_detail', getAllOMRReceivedDetails);
router.put('/omr_received_detail/:id', updateOMRReceivedDetails);
router.delete('/omr_received_detail/:id', deleteOMRReceivedDetails);

export default router;