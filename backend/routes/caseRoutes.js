import express from 'express';
import multer from 'multer';
import {
  getLawyerCases,
  getLawyerCaseStats,
  getCaseById,
  createCase,
  updateCase,
  deleteCase,
  addTimelineEntry,
  getClientCases,
  uploadCaseDocument,
  getClientDocuments,
  deleteCaseDocument
} from '../controllers/caseController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow only PDF, JPG, PNG
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, JPG, and PNG files are allowed'));
    }
  }
});

// Lawyer routes
router.get('/lawyer', protect, authorize('lawyer'), getLawyerCases);
router.get('/lawyer/stats', protect, authorize('lawyer'), getLawyerCaseStats);

// Client routes
router.get('/client', protect, authorize('client'), getClientCases);
router.get('/client/documents', protect, authorize('client'), getClientDocuments);

// General case routes
router.post('/', protect, authorize('lawyer'), createCase);
router.get('/:id', protect, getCaseById);
router.put('/:id', protect, authorize('lawyer'), updateCase);
router.delete('/:id', protect, authorize('lawyer'), deleteCase);

// Timeline routes
router.post('/:id/timeline', protect, addTimelineEntry);

// Document routes
router.post('/:id/documents', protect, upload.single('document'), uploadCaseDocument);
router.delete('/:caseId/documents/:documentId', protect, deleteCaseDocument);

export default router;
