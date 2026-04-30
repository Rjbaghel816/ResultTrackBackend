import express from 'express';
import {
  CbcsaddOMRReceivedDetails,
  CbcsgetAllOMRReceivedDetails,
  CbcsupdateOMRReceivedDetails,
  CbcsdeleteOMRReceivedDetails,
  CbcsmarkAsDoneResult
} from '../controllers/cbcsOmrReceivedDetailsController.js';

const router = express.Router();

// Routes
router.post('/Cbcsomr_received_detail', CbcsaddOMRReceivedDetails);
router.get('/Cbcsomr_received_detail', CbcsgetAllOMRReceivedDetails);
router.put('/Cbcsomr_received_detail/:id', CbcsupdateOMRReceivedDetails);
router.delete('/Cbcsomr_received_detail/:id', CbcsdeleteOMRReceivedDetails);
router.post('/Cbcsomr_received_detail/mark-as-done', CbcsmarkAsDoneResult);

export default router;
