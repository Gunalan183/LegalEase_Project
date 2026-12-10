import express from 'express';
import {
  createAppointment,
  getAppointments,
  getAppointmentById,
  confirmAppointment,
  rejectAppointment,
  cancelAppointment,
  completeAppointment,
  getAvailableSlots,
  getAppointmentStats
} from '../controllers/appointmentController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/availability/:lawyerId/:date', getAvailableSlots);

// Protected routes - All authenticated users
router.get('/', protect, getAppointments);
router.get('/stats', protect, authorize('lawyer', 'admin'), getAppointmentStats);
router.get('/:id', protect, getAppointmentById);

// Client routes
router.post('/', protect, authorize('client'), createAppointment);

// Lawyer routes
router.put('/:id/confirm', protect, authorize('lawyer'), confirmAppointment);
router.put('/:id/reject', protect, authorize('lawyer'), rejectAppointment);
router.put('/:id/complete', protect, authorize('lawyer'), completeAppointment);

// Client or Lawyer routes
router.put('/:id/cancel', protect, authorize('client', 'lawyer', 'admin'), cancelAppointment);

export default router;
