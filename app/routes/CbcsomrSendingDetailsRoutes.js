import express from 'express';
import multer from 'multer';
import {
  CbcsaddOMRSendingDetails,
  CbcsgetAllOMRSendingDetails,
  CbcsupdateOMRSendingDetails,
  CbcsdeleteOMRSendingDetails,CbcsbulkAddCourses
} from '../controllers/cbcsOmrDetailController.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// Routes
router.post('/Cbcsomr_sending_detail', CbcsaddOMRSendingDetails);
router.get('/Cbcsomr_sending_detail', CbcsgetAllOMRSendingDetails);
router.put('/Cbcsomr_sending_detail/:id', CbcsupdateOMRSendingDetails);
router.delete('/Cbcsomr_sending_detail/:id', CbcsdeleteOMRSendingDetails);
router.post('/Cbcscourses/bulk', upload.single('file'), CbcsbulkAddCourses);

export default router;