import api from './api';

/**
 * Case Service
 * Handles all case-related API calls
 */

/**
 * Get all cases for lawyer
 */
export const getLawyerCases = async (filters = {}) => {
  try {
    const params = new URLSearchParams();
    
    if (filters.status) params.append('status', filters.status);
    if (filters.search) params.append('search', filters.search);
    if (filters.page) params.append('page', filters.page);
    if (filters.limit) params.append('limit', filters.limit);
    
    const response = await api.get(`/cases/lawyer?${params.toString()}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to get cases' };
  }
};

/**
 * Get case statistics for lawyer
 */
export const getLawyerCaseStats = async () => {
  try {
    const response = await api.get('/cases/lawyer/stats');
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to get case statistics' };
  }
};

/**
 * Get single case by ID
 */
export const getCaseById = async (caseId) => {
  try {
    const response = await api.get(`/cases/${caseId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to get case details' };
  }
};

/**
 * Create new case
 */
export const createCase = async (caseData) => {
  try {
    const response = await api.post('/cases', caseData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to create case' };
  }
};

/**
 * Update case
 */
export const updateCase = async (caseId, caseData) => {
  try {
    const response = await api.put(`/cases/${caseId}`, caseData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to update case' };
  }
};

/**
 * Delete case
 */
export const deleteCase = async (caseId) => {
  try {
    const response = await api.delete(`/cases/${caseId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to delete case' };
  }
};

/**
 * Add timeline entry to case
 */
export const addTimelineEntry = async (caseId, entryData) => {
  try {
    const response = await api.post(`/cases/${caseId}/timeline`, entryData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to add timeline entry' };
  }
};

/**
 * Get cases for client
 */
export const getClientCases = async () => {
  try {
    const response = await api.get('/cases/client');
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to get cases' };
  }
};

/**
 * Get all documents for client
 */
export const getClientDocuments = async (filters = {}) => {
  try {
    const params = new URLSearchParams();
    
    if (filters.category) params.append('category', filters.category);
    if (filters.search) params.append('search', filters.search);
    
    const response = await api.get(`/cases/client/documents?${params.toString()}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to get documents' };
  }
};

/**
 * Upload document to case
 */
export const uploadCaseDocument = async (caseId, formData) => {
  try {
    const response = await api.post(`/cases/${caseId}/documents`, formData, {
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
 * Delete document from case
 */
export const deleteCaseDocument = async (caseId, documentId) => {
  try {
    const response = await api.delete(`/cases/${caseId}/documents/${documentId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to delete document' };
  }
};

export default {
  getLawyerCases,
  getLawyerCaseStats,
  getCaseById,
  createCase,
  updateCase,
  deleteCase,
  addTimelineEntry,
  getClientCases,
  getClientDocuments,
  uploadCaseDocument,
  deleteCaseDocument
};
