import express from 'express';
import {
  getLawyerCases,
  getLawyerCaseStats,
  getCaseById,
  createCase,
  updateCase,
  deleteCase,
  addTimelineEntry,
  getClientCases
} from '../controllers/caseController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Lawyer routes
router.get('/lawyer', protect, authorize('lawyer'), getLawyerCases);
router.get('/lawyer/stats', protect, authorize('lawyer'), getLawyerCaseStats);

// Client routes
router.get('/client', protect, authorize('client'), getClientCases);

// General case routes
router.post('/', protect, authorize('lawyer'), createCase);
router.get('/:id', protect, getCaseById);
router.put('/:id', protect, authorize('lawyer'), updateCase);
router.delete('/:id', protect, authorize('lawyer'), deleteCase);

// Timeline routes
router.post('/:id/timeline', protect, addTimelineEntry);

export default router;
