import api from './api';

/**
 * Send a message to the AI Legal Assistant.
 * @param {string} message - the user's question
 * @param {Array} history - previous messages [{ role: 'user'|'assistant', content }]
 * @returns {Promise<{reply: string}>}
 */
export const askLegalAssistant = async (message, history = []) => {
  try {
    const response = await api.post('/ai/legal-assistant', { message, history });
    return response.data?.data || {};
  } catch (error) {
    throw error.response?.data || { message: 'Failed to get AI response' };
  }
};

export default askLegalAssistant;
