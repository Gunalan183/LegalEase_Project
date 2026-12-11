import express from 'express';
import multer from 'multer';
import {
  getMyProfile,
  updateProfile,
  markProfileComplete,
  uploadDocument,
  deleteDocument,
  getAllLawyers,
  getLawyerRecommendations,
  getLawyerById,
  getLawyerByUserId,
  getPendingLawyers,
  verifyLawyer,
  rejectLawyer,
  getLawyerStats
} from '../controllers/lawyerController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow only PDF, JPG, PNG
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, JPG, and PNG files are allowed'));
    }
  }
});

// Lawyer-only routes (must come before /:id to avoid conflicts)
router.get('/profile/me', protect, authorize('lawyer'), getMyProfile);
router.put('/profile', protect, authorize('lawyer'), updateProfile);
router.post('/profile/complete', protect, authorize('lawyer'), markProfileComplete);
router.post('/documents', protect, authorize('lawyer'), upload.single('document'), uploadDocument);
router.delete('/documents/:id', protect, authorize('lawyer'), deleteDocument);
router.get('/stats/me', protect, authorize('lawyer'), getLawyerStats);

// Admin-only routes (must come before /:id to avoid conflicts)
router.get('/admin/pending', protect, authorize('admin'), getPendingLawyers);
router.put('/admin/verify/:id', protect, authorize('admin'), verifyLawyer);
router.put('/admin/reject/:id', protect, authorize('admin'), rejectLawyer);

// Public routes (must come last to avoid matching specific routes as IDs)
router.get('/', getAllLawyers);
router.get('/recommend', getLawyerRecommendations); // Must be before /:id
router.get('/user/:userId', getLawyerByUserId); // Get lawyer by User ID
router.get('/:id', getLawyerById); // Get lawyer by Lawyer Profile ID

export default router;
