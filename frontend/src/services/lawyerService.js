import api from './api';

/**
 * Lawyer Service
 * Handles all lawyer-related API calls
 */

/**
 * Constants for lawyer profile forms
 */
export const lawyerConstants = {
  SPECIALIZATIONS: [
    'Criminal Law',
    'Civil Law',
    'Corporate Law',
    'Family Law',
    'Property Law',
    'Tax Law',
    'Labor Law',
    'Intellectual Property',
    'Consumer Law',
    'Constitutional Law'
  ],
  CONSULTATION_MODES: [
    'In-Person',
    'Video Call',
    'Phone Call',
    'Chat'
  ],
  DAYS: [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday'
  ],
  DOCUMENT_TYPES: [
    'Bar Council Certificate',
    'Educational Certificate',
    'Identity Proof',
    'Practice Certificate',
    'Other'
  ]
};

/**
 * Create an empty lawyer form
 */
export const createEmptyLawyerForm = (user) => ({
  fullName: user?.fullName || '',
  phone: user?.phone || '',
  email: user?.email || '',
  barCouncilNumber: '',
  specialization: [],
  experience: 0,
  education: [],
  officeAddress: {
    street: '',
    city: '',
    state: '',
    zipCode: ''
  },
  consultationFee: 0,
  consultationModes: [],
  languages: [],
  about: '',
  availability: {
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    timeSlots: [{ start: '09:00', end: '17:00' }]
  },
  verificationDocuments: []
});

/**
 * Convert lawyer profile to form data
 */
const asArray = (value, fallback = []) => (Array.isArray(value) ? value : fallback);

const DEFAULT_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const DEFAULT_TIME_SLOTS = [{ start: '09:00', end: '17:00' }];

const normalizeAvailability = (availability) => ({
  days: asArray(availability?.days, DEFAULT_DAYS),
  timeSlots: asArray(availability?.timeSlots, DEFAULT_TIME_SLOTS)
});

export const lawyerProfileToForm = (lawyer, user) => {
  if (!lawyer) return createEmptyLawyerForm(user);

  return {
    fullName: user?.fullName || lawyer.fullName || '',
    phone: user?.phone || lawyer.phone || '',
    email: user?.email || lawyer.email || '',
    barCouncilNumber: lawyer.barCouncilNumber || '',
    specialization: asArray(lawyer.specialization),
    experience: lawyer.experience || 0,
    education: asArray(lawyer.education),
    officeAddress: lawyer.officeAddress || {
      street: '',
      city: '',
      state: '',
      zipCode: ''
    },
    consultationFee: lawyer.consultationFee || 0,
    consultationModes: asArray(lawyer.consultationModes),
    languages: asArray(lawyer.languages),
    about: lawyer.about || '',
    availability: normalizeAvailability(lawyer.availability),
    verificationDocuments: asArray(lawyer.verificationDocuments)
  };
};

/**
 * Get current lawyer's profile (alias for getMyProfile)
 */
export const getMyLawyerProfile = async () => {
  return getMyProfile();
};

/**
 * Save lawyer profile (alias for updateProfile)
 */
export const saveLawyerProfile = async (profileData) => {
  return updateProfile(profileData);
};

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
 * Get single lawyer details by Lawyer Profile ID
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
 * Get single lawyer details by User ID
 */
export const getLawyerByUserId = async (userId) => {
  try {
    const response = await api.get(`/lawyers/user/${userId}`);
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

/**
 * Get smart lawyer recommendations based on location & specialization
 */
export const getLawyerRecommendations = async (filters = {}) => {
  try {
    const params = new URLSearchParams();
    if (filters.city) params.append('city', filters.city);
    if (filters.specialization) params.append('specialization', filters.specialization);
    const response = await api.get(`/lawyers/recommend?${params.toString()}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to get recommendations' };
  }
};

export default {
  getMyProfile,
  updateProfile,
  markProfileComplete,
  uploadDocument,
  deleteDocument,
  getAllLawyers,
  getLawyerRecommendations,
  getLawyerById,
  getPendingLawyers,
  verifyLawyer,
  rejectLawyer,
  getLawyerStats
};
