import express from 'express';
import {
  getUserStats,
  getAllUsers,
  toggleUserStatus,
  deleteUser,
  getAppointmentStats,
  getAllAppointments,
  getAllLawyers,
  getLawyerById,
  getSystemStatus
} from '../controllers/adminController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected and admin-only
router.use(protect);
router.use(adminOnly);

// User management routes
router.get('/users/stats', getUserStats);
router.get('/users', getAllUsers);
router.patch('/users/:id/status', toggleUserStatus);
router.delete('/users/:id', deleteUser);

// Lawyer management routes
router.get('/lawyers', getAllLawyers);
router.get('/lawyers/:id', getLawyerById);

// Appointment management routes
router.get('/appointments/stats', getAppointmentStats);
router.get('/appointments', getAllAppointments);
router.get('/system-status', getSystemStatus);

export default router;
