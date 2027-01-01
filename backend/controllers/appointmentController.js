import Appointment from '../models/Appointment.js';
import Lawyer from '../models/Lawyer.js';
import User from '../models/User.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { sendRealtimeNotification } from '../socket.js';

const appointmentWhen = (apt) => {
  const date = apt.appointmentDate
    ? new Date(apt.appointmentDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : '';
  return `${date} at ${apt.timeSlot?.start || ''}`.trim();
};

/**
 * @desc    Create new appointment
 * @route   POST /api/appointments
 * @access  Private (Client only)
 */
export const createAppointment = async (req, res, next) => {
  try {
    const { lawyerId, appointmentDate, timeSlot, consultationType, reason, notes } = req.body;
    
    // Check if lawyer exists and is verified
    const lawyer = await Lawyer.findOne({ userId: lawyerId, verificationStatus: 'verified' });
    if (!lawyer) {
      return sendError(res, 404, 'Lawyer not found or not verified');
    }
    
    // Check if time slot is available
    const existingAppointment = await Appointment.findOne({
      lawyerId,
      appointmentDate: new Date(appointmentDate),
      'timeSlot.start': timeSlot.start,
      status: { $in: ['pending', 'confirmed'] }
    });
    
    if (existingAppointment) {
      return sendError(res, 400, 'This time slot is already booked');
    }
    
    // Create appointment
    const appointment = await Appointment.create({
      clientId: req.user._id,
      lawyerId,
      appointmentDate: new Date(appointmentDate),
      timeSlot,
      consultationType,
      reason,
      notes,
      fee: lawyer.consultationFee
    });
    
    // Populate references
    await appointment.populate([
      { path: 'clientId', select: 'fullName email phone' },
      { path: 'lawyerId', select: 'fullName email phone' }
    ]);

    sendRealtimeNotification(lawyerId, {
      title: 'New appointment request',
      message: `${req.user.fullName || 'A client'} requested a consultation on ${appointmentWhen(appointment)}.`,
      type: 'appointment',
      link: '/lawyer/appointments'
    });

    return sendSuccess(res, 201, 'Appointment created successfully', { appointment });
  } catch (error) {
    console.error('Create Appointment Error:', error);
    next(error);
  }
};

/**
 * @desc    Get all appointments (filtered by role)
 * @route   GET /api/appointments
 * @access  Private
 */
export const getAppointments = async (req, res, next) => {
  try {
    const { status, date, page = 1, limit = 10 } = req.query;
    
    // Build query based on user role
    let query = {};
    
    if (req.user.role === 'client') {
      query.clientId = req.user._id;
    } else if (req.user.role === 'lawyer') {
      query.lawyerId = req.user._id;
    } else if (req.user.role !== 'admin') {
      return sendError(res, 403, 'Unauthorized');
    }
    
    // Apply filters
    if (status) {
      query.status = status;
    }
    
    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      query.appointmentDate = { $gte: startDate, $lte: endDate };
    }
    
    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get appointments
    const appointments = await Appointment.find(query)
      .populate('clientId', 'fullName email phone')
      .populate('lawyerId', 'fullName email phone')
      .sort({ appointmentDate: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Appointment.countDocuments(query);
    
    return sendSuccess(res, 200, 'Appointments retrieved successfully', {
      appointments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get Appointments Error:', error);
    next(error);
  }
};

/**
 * @desc    Get single appointment
 * @route   GET /api/appointments/:id
 * @access  Private
 */
export const getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('clientId', 'fullName email phone address')
      .populate('lawyerId', 'fullName email phone');
    
    if (!appointment) {
      return sendError(res, 404, 'Appointment not found');
    }
    
    // Check authorization
    if (
      req.user.role !== 'admin' &&
      appointment.clientId._id.toString() !== req.user._id.toString() &&
      appointment.lawyerId._id.toString() !== req.user._id.toString()
    ) {
      return sendError(res, 403, 'Unauthorized to view this appointment');
    }
    
    return sendSuccess(res, 200, 'Appointment retrieved successfully', { appointment });
  } catch (error) {
    console.error('Get Appointment Error:', error);
    next(error);
  }
};

/**
 * @desc    Confirm appointment (Lawyer only)
 * @route   PUT /api/appointments/:id/confirm
 * @access  Private (Lawyer only)
 */
export const confirmAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    
    if (!appointment) {
      return sendError(res, 404, 'Appointment not found');
    }
    
    // Check if lawyer owns this appointment
    if (appointment.lawyerId.toString() !== req.user._id.toString()) {
      return sendError(res, 403, 'Unauthorized');
    }
    
    if (!appointment.canBeConfirmed()) {
      return sendError(res, 400, 'Appointment cannot be confirmed');
    }
    
    appointment.status = 'confirmed';
    appointment.confirmedAt = Date.now();
    await appointment.save();
    
    await appointment.populate([
      { path: 'clientId', select: 'fullName email phone' },
      { path: 'lawyerId', select: 'fullName email phone' }
    ]);

    sendRealtimeNotification(appointment.clientId._id, {
      title: 'Appointment confirmed',
      message: `${appointment.lawyerId?.fullName || 'Your lawyer'} confirmed your consultation on ${appointmentWhen(appointment)}.`,
      type: 'appointment',
      link: '/client/appointments'
    });

    return sendSuccess(res, 200, 'Appointment confirmed successfully', { appointment });
  } catch (error) {
    console.error('Confirm Appointment Error:', error);
    next(error);
  }
};

/**
 * @desc    Reject appointment (Lawyer only)
 * @route   PUT /api/appointments/:id/reject
 * @access  Private (Lawyer only)
 */
export const rejectAppointment = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    
    if (!appointment) {
      return sendError(res, 404, 'Appointment not found');
    }
    
    // Check if lawyer owns this appointment
    if (appointment.lawyerId.toString() !== req.user._id.toString()) {
      return sendError(res, 403, 'Unauthorized');
    }
    
    if (appointment.status !== 'pending') {
      return sendError(res, 400, 'Only pending appointments can be rejected');
    }
    
    appointment.status = 'rejected';
    appointment.lawyerNotes = reason || 'Rejected by lawyer';
    await appointment.save();

    sendRealtimeNotification(appointment.clientId, {
      title: 'Appointment declined',
      message: `Your consultation request for ${appointmentWhen(appointment)} was declined${reason ? `: ${reason}` : '.'}`,
      type: 'appointment',
      link: '/client/appointments'
    });

    return sendSuccess(res, 200, 'Appointment rejected', { appointment });
  } catch (error) {
    console.error('Reject Appointment Error:', error);
    next(error);
  }
};

/**
 * @desc    Cancel appointment
 * @route   PUT /api/appointments/:id/cancel
 * @access  Private (Client or Lawyer)
 */
export const cancelAppointment = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    
    if (!appointment) {
      return sendError(res, 404, 'Appointment not found');
    }
    
    // Check authorization
    const isClient = appointment.clientId.toString() === req.user._id.toString();
    const isLawyer = appointment.lawyerId.toString() === req.user._id.toString();
    
    if (!isClient && !isLawyer && req.user.role !== 'admin') {
      return sendError(res, 403, 'Unauthorized');
    }
    
    if (!appointment.canBeCancelled()) {
      return sendError(res, 400, 'Appointment cannot be cancelled (less than 2 hours before appointment or already completed/cancelled)');
    }
    
    appointment.status = 'cancelled';
    appointment.cancellationReason = reason;
    appointment.cancelledBy = req.user._id;
    appointment.cancelledAt = Date.now();
    await appointment.save();

    // Notify the other party
    const cancelledByClient = appointment.clientId.toString() === req.user._id.toString();
    const recipientId = cancelledByClient ? appointment.lawyerId : appointment.clientId;
    sendRealtimeNotification(recipientId, {
      title: 'Appointment cancelled',
      message: `The consultation on ${appointmentWhen(appointment)} was cancelled${reason ? `: ${reason}` : '.'}`,
      type: 'appointment',
      link: cancelledByClient ? '/lawyer/appointments' : '/client/appointments'
    });

    return sendSuccess(res, 200, 'Appointment cancelled successfully', { appointment });
  } catch (error) {
    console.error('Cancel Appointment Error:', error);
    next(error);
  }
};

/**
 * @desc    Complete appointment (Lawyer only)
 * @route   PUT /api/appointments/:id/complete
 * @access  Private (Lawyer only)
 */
export const completeAppointment = async (req, res, next) => {
  try {
    const { notes } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    
    if (!appointment) {
      return sendError(res, 404, 'Appointment not found');
    }
    
    // Check if lawyer owns this appointment
    if (appointment.lawyerId.toString() !== req.user._id.toString()) {
      return sendError(res, 403, 'Unauthorized');
    }
    
    if (!appointment.canBeCompleted()) {
      return sendError(res, 400, 'Appointment cannot be completed');
    }
    
    appointment.status = 'completed';
    appointment.completedAt = Date.now();
    if (notes) {
      appointment.lawyerNotes = notes;
    }
    await appointment.save();
    
    // Update lawyer's total cases
    await Lawyer.findOneAndUpdate(
      { userId: appointment.lawyerId },
      { $inc: { totalCases: 1 } }
    );

    sendRealtimeNotification(appointment.clientId, {
      title: 'Consultation completed',
      message: `Your consultation with ${req.user.fullName || 'your lawyer'} on ${appointmentWhen(appointment)} is marked completed.`,
      type: 'appointment',
      link: '/client/appointments'
    });

    return sendSuccess(res, 200, 'Appointment completed successfully', { appointment });
  } catch (error) {
    console.error('Complete Appointment Error:', error);
    next(error);
  }
};

/**
 * @desc    Get available time slots for a lawyer on a specific date
 * @route   GET /api/appointments/availability/:lawyerId/:date
 * @access  Public
 */
export const getAvailableSlots = async (req, res, next) => {
  try {
    const { lawyerId, date } = req.params;
    
    // Get lawyer profile
    const lawyer = await Lawyer.findOne({ userId: lawyerId });
    if (!lawyer || !lawyer.availability || !lawyer.availability.timeSlots) {
      return sendSuccess(res, 200, 'No availability set', { availableSlots: [] });
    }
    
    // Get day of week
    const appointmentDate = new Date(date);
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayName = dayNames[appointmentDate.getDay()];
    
    // Check if lawyer works on this day
    if (!lawyer.availability.days.includes(dayName)) {
      return sendSuccess(res, 200, 'Lawyer not available on this day', { availableSlots: [] });
    }
    
    // Get booked slots for this date
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);
    
    const bookedAppointments = await Appointment.find({
      lawyerId,
      appointmentDate: { $gte: startDate, $lte: endDate },
      status: { $in: ['pending', 'confirmed'] }
    });
    
    const bookedSlots = bookedAppointments.map(apt => apt.timeSlot.start);
    
    // Filter available slots
    const availableSlots = lawyer.availability.timeSlots
      .filter(slot => !bookedSlots.includes(slot.start))
      .map(slot => ({
        start: slot.start,
        end: slot.end,
        available: true
      }));
    
    return sendSuccess(res, 200, 'Available slots retrieved', { availableSlots });
  } catch (error) {
    console.error('Get Available Slots Error:', error);
    next(error);
  }
};

/**
 * @desc    Get appointment statistics (Lawyer or Admin)
 * @route   GET /api/appointments/stats
 * @access  Private (Lawyer or Admin)
 */
export const getAppointmentStats = async (req, res, next) => {
  try {
    let query = {};
    
    if (req.user.role === 'lawyer') {
      query.lawyerId = req.user._id;
    } else if (req.user.role !== 'admin') {
      return sendError(res, 403, 'Unauthorized');
    }
    
    const [
      totalAppointments,
      pendingAppointments,
      confirmedAppointments,
      completedAppointments,
      cancelledAppointments
    ] = await Promise.all([
      Appointment.countDocuments(query),
      Appointment.countDocuments({ ...query, status: 'pending' }),
      Appointment.countDocuments({ ...query, status: 'confirmed' }),
      Appointment.countDocuments({ ...query, status: 'completed' }),
      Appointment.countDocuments({ ...query, status: 'cancelled' })
    ]);
    
    const stats = {
      total: totalAppointments,
      pending: pendingAppointments,
      confirmed: confirmedAppointments,
      completed: completedAppointments,
      cancelled: cancelledAppointments
    };
    
    return sendSuccess(res, 200, 'Statistics retrieved successfully', { stats });
  } catch (error) {
    console.error('Get Appointment Stats Error:', error);
    next(error);
  }
};
