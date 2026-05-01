import express from 'express';
import * as issuesController from '../controllers/issuesController.js';

const router = express.Router();

// All routes here are prefixed with /api/issues in Router.js

// GET /api/issues - Get all issues
router.get('/', issuesController.getAllIssues);

// GET /api/issues/:id - Get single issue by ID
router.get('/:id', issuesController.getIssueById);

// POST /api/issues - Create new issue
router.post('/', issuesController.createIssue);

// PUT /api/issues/:id - Update issue (reply and resolve)
router.put('/:id', issuesController.updateIssue);

// DELETE /api/issues/:id - Delete issue
router.delete('/:id', issuesController.deleteIssue);

export default router;