import api from './api';

/**
 * Lawyer Service
 * Handles all lawyer-related API calls
 */

/**
 * Get current lawyer's profile
 */
export const getMyProfile = async () => {
  try {
    const response = await api.get('/lawyers/profile/me');
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to get profile' };
  }
};

/**
 * Update lawyer profile
 */
export const updateProfile = async (profileData) => {
  try {
    const response = await api.put('/lawyers/profile', profileData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to update profile' };
  }
};

/**
 * Mark profile as complete
 */
export const markProfileComplete = async () => {
  try {
    const response = await api.post('/lawyers/profile/complete');
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to mark profile as complete' };
  }
};

/**
 * Upload verification document
 */
export const uploadDocument = async (formData) => {
  try {
    const response = await api.post('/lawyers/documents', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to upload document' };
  }
};

/**
 * Delete verification document
 */
export const deleteDocument = async (documentId) => {
  try {
    const response = await api.delete(`/lawyers/documents/${documentId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to delete document' };
  }
};

/**
 * Get all verified lawyers with filters
 */
export const getAllLawyers = async (filters = {}) => {
  try {
    const params = new URLSearchParams();
    
    if (filters.specialization) params.append('specialization', filters.specialization);
    if (filters.experience) params.append('experience', filters.experience);
    if (filters.city) params.append('city', filters.city);
    if (filters.search) params.append('search', filters.search);
    if (filters.page) params.append('page', filters.page);
    if (filters.limit) params.append('limit', filters.limit);
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    
    const response = await api.get(`/lawyers?${params.toString()}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to get lawyers' };
  }
};

/**
 * Get single lawyer details
 */
export const getLawyerById = async (lawyerId) => {
  try {
    const response = await api.get(`/lawyers/${lawyerId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to get lawyer details' };
  }
};

/**
 * Get pending lawyers for admin
 */
export const getPendingLawyers = async (status = 'pending') => {
  try {
    const response = await api.get(`/lawyers/admin/pending?status=${status}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to get pending lawyers' };
  }
};

/**
 * Verify lawyer (Admin only)
 */
export const verifyLawyer = async (lawyerId, notes = '') => {
  try {
    const response = await api.put(`/lawyers/admin/verify/${lawyerId}`, { notes });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to verify lawyer' };
  }
};

/**
 * Reject lawyer verification (Admin only)
 */
export const rejectLawyer = async (lawyerId, notes) => {
  try {
    const response = await api.put(`/lawyers/admin/reject/${lawyerId}`, { notes });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to reject lawyer' };
  }
};

/**
 * Get lawyer statistics
 */
export const getLawyerStats = async () => {
  try {
    const response = await api.get('/lawyers/stats/me');
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to get statistics' };
  }
};

export default {
  getMyProfile,
  updateProfile,
  markProfileComplete,
  uploadDocument,
  deleteDocument,
  getAllLawyers,
  getLawyerById,
  getPendingLawyers,
  verifyLawyer,
  rejectLawyer,
  getLawyerStats
};
