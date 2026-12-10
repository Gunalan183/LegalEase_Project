import api from './api';

/**
 * Appointment Service
 * Handles all appointment-related API calls
 */

/**
 * Create new appointment
 */
export const createAppointment = async (appointmentData) => {
  try {
    const response = await api.post('/appointments', appointmentData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to create appointment' };
  }
};

/**
 * Get all appointments (filtered by role and status)
 */
export const getAppointments = async (filters = {}) => {
  try {
    const params = new URLSearchParams();
    
    if (filters.status) params.append('status', filters.status);
    if (filters.date) params.append('date', filters.date);
    if (filters.page) params.append('page', filters.page);
    if (filters.limit) params.append('limit', filters.limit);
    
    const response = await api.get(`/appointments?${params.toString()}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to get appointments' };
  }
};

/**
 * Get single appointment by ID
 */
export const getAppointmentById = async (appointmentId) => {
  try {
    const response = await api.get(`/appointments/${appointmentId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to get appointment' };
  }
};

/**
 * Confirm appointment (Lawyer only)
 */
export const confirmAppointment = async (appointmentId) => {
  try {
    const response = await api.put(`/appointments/${appointmentId}/confirm`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to confirm appointment' };
  }
};

/**
 * Reject appointment (Lawyer only)
 */
export const rejectAppointment = async (appointmentId, reason) => {
  try {
    const response = await api.put(`/appointments/${appointmentId}/reject`, { reason });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to reject appointment' };
  }
};

/**
 * Cancel appointment
 */
export const cancelAppointment = async (appointmentId, reason) => {
  try {
    const response = await api.put(`/appointments/${appointmentId}/cancel`, { reason });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to cancel appointment' };
  }
};

/**
 * Complete appointment (Lawyer only)
 */
export const completeAppointment = async (appointmentId, notes) => {
  try {
    const response = await api.put(`/appointments/${appointmentId}/complete`, { notes });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to complete appointment' };
  }
};

/**
 * Get available time slots for a lawyer on a specific date
 */
export const getAvailableSlots = async (lawyerId, date) => {
  try {
    const response = await api.get(`/appointments/availability/${lawyerId}/${date}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to get available slots' };
  }
};

/**
 * Get appointment statistics (Lawyer or Admin)
 */
export const getAppointmentStats = async () => {
  try {
    const response = await api.get('/appointments/stats');
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to get statistics' };
  }
};

export default {
  createAppointment,
  getAppointments,
  getAppointmentById,
  confirmAppointment,
  rejectAppointment,
  cancelAppointment,
  completeAppointment,
  getAvailableSlots,
  getAppointmentStats
};
