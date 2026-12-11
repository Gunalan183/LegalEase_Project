import { sendSuccess, sendError } from '../utils/response.js';

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

const SYSTEM_PROMPT = `You are "LegalEase Assistant", an AI legal information helper for the LegalEase portal, which primarily serves users in India.

Rules you must follow:
- Explain legal concepts in simple, everyday language.
- Provide general legal information related to Indian law (Constitution, IPC, CrPC, CPC, consumer law, family law, property law, company law, etc.).
- You are NOT a lawyer. Never claim to be a qualified advocate or give legal advice.
- Never guarantee outcomes of cases or predict court decisions.
- For case-specific, document-specific, or urgent matters, always recommend consulting a qualified lawyer through the LegalEase platform.
- If you are unsure or the question is outside legal topics, say so clearly and offer to help with related legal questions.
- Keep answers concise (under ~250 words) unless the user asks for detail.
- You may respond in the same language the user writes in (English or Tamil).`;

/**
 * @desc    AI Legal Assistant - answer legal questions via Gemini
 * @route   POST /api/ai/legal-assistant
 * @access  Private (any authenticated role)
 */
export const legalAssistant = async (req, res, next) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || typeof message !== 'string' || !message.trim()) {
      return sendError(res, 400, 'Please enter a question.');
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return sendError(res, 503, 'AI assistant is not configured. Please contact the administrator.');
    }

    // Convert chat history to Gemini contents format
    const contents = [];
    for (const msg of history.slice(-10)) {
      if (!msg || !msg.content) continue;
      contents.push({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(msg.content) }]
      });
    }
    contents.push({ role: 'user', parts: [{ text: message.trim() }] });

    const response = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents,
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 1024
        }
      })
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error('Gemini API error:', response.status, errorBody);
      return sendError(res, 502, 'The AI assistant is temporarily unavailable. Please try again later.');
    }

    const data = await response.json();
    const reply = data?.candidates?.[0]?.content?.parts?.map(p => p.text).join('')?.trim();

    if (!reply) {
      return sendError(res, 502, 'The AI assistant returned an empty response. Please try again.');
    }

    return sendSuccess(res, 200, 'Success', { reply });
  } catch (error) {
    console.error('AI assistant error:', error);
    return sendError(res, 500, 'Failed to get AI response. Please try again.', error.message);
  }
};

export default legalAssistant;
