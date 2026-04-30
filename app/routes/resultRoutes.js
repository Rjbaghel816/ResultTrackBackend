import express from 'express';
import {
  createResult,
  getAllResults,
  getResultAdminDashboard,
  returnResultWithRemark,
  resubmitResult,
  startProcessing,
  markCompleted,
  addRemarkToResult,
  checkResult,
  getResultById,
  raiseIssue,
  resolveIssue,
  markResultsComplete,
  getResultsByStatus
} from '../controllers/resultController.js';

const router = express.Router();

router.get('/results/check', checkResult);
router.get('/results/:id', getResultById);
router.post('/results/raise-issue', raiseIssue);
router.post('/results/resolve', resolveIssue);
router.post('/results', createResult);
router.get('/results', getAllResults);
router.get('/results/admin-dashboard', getResultAdminDashboard);
router.post('/results/:id/return', returnResultWithRemark);
router.post('/results/:id/resubmit', resubmitResult);
router.post('/results/:id/start-processing', startProcessing);
router.post('/results/:id/mark-completed', markCompleted);
router.post('/results/:id/remarks', addRemarkToResult);
router.put('/results/mark-complete', markResultsComplete);
router.get('/results/filter', getResultsByStatus);

export default router;
