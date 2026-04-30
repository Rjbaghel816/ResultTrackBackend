import express from 'express';
import * as issuesController from '../controllers/issuesController.js';

const router = express.Router();

// GET /api/issues - Get all issues
router.get('/issues', issuesController.getAllIssues);

// GET /api/issues/:id - Get single issue by ID
router.get('/issues/:id', issuesController.getIssueById);

// POST /api/issues - Create new issue
router.post('/issues', issuesController.createIssue);

// PUT /api/issues/:id - Update issue (reply and resolve)
router.put('/issues/:id', issuesController.updateIssue);

// DELETE /api/issues/:id - Delete issue
router.delete('/issues/:id', issuesController.deleteIssue);

export default router;