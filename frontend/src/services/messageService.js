import api from './api';

/**
 * Message Service
 * Handles direct messaging between users
 */

export const sendMessage = async (receiverId, content) => {
  try {
    const response = await api.post('/messages', { receiverId, content });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to send message' };
  }
};

export const getConversations = async () => {
  try {
    const response = await api.get('/messages/conversations');
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to load conversations' };
  }
};

export const getThread = async (userId) => {
  try {
    const response = await api.get(`/messages/thread/${userId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to load messages' };
  }
};
