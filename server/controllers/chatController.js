// server/controllers/chatController.js
import AIService from '../services/aiService.js';
import { getFilterStatus, CRISIS_RESPONSE } from '../middleware/contentFilter.js';

export const MAX_MESSAGE_LENGTH = 2000; // the app limits input to 500; this is a server-side guard

/**
 * Shared chat logic used by both the REST route and the Socket.io handler.
 *  - crisis detected     -> fixed crisis-support message (no model call)
 *  - distress detected   -> model call with extra-care guidance
 *  - sensitive topic(s)  -> model call in safeMode with the matched topics
 *  - otherwise           -> normal model call
 * Returns { status, body } where body.message is the reply text.
 */
export async function handleChatMessage({ message, history = [], language = 'en' }) {
  if (!message || typeof message !== 'string' || !message.trim()) {
    return { status: 400, body: { success: false, error: 'Message is required' } };
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return { status: 400, body: { success: false, error: `Message is too long (max ${MAX_MESSAGE_LENGTH} characters)` } };
  }
  const safeHistory = Array.isArray(history) ? history : [];
  const safeLanguage = typeof language === 'string' && language.length <= 20 ? language : 'en';

  const filter = getFilterStatus(message);

  if (filter?.crisis) {
    return {
      status: 200,
      body: { success: true, filtered: true, type: 'crisis', message: CRISIS_RESPONSE },
    };
  }

  const safeMode = !!filter?.safeMode;
  const matchedTopics = filter?.matched || [];
  const distress = !!filter?.distress;

  const aiResponse = await AIService.generateResponse(
    message,
    safeHistory,
    safeLanguage,
    safeMode,
    matchedTopics,
    distress
  );

  const aiMessage =
    typeof aiResponse?.message === 'string' && aiResponse.message
      ? aiResponse.message
      : "I'm here to listen. You can tell me more about what's on your mind.";

  return {
    status: 200,
    body: {
      success: true,
      filtered: safeMode,
      matchedTopics,
      message: aiMessage,
      model: aiResponse?.model,
      tokensUsed: aiResponse?.tokensUsed,
    },
  };
}

/**
 * POST /api/chat
 * Body: { message, history?, language? }
 */
export const sendMessage = async (req, res) => {
  try {
    const { message, history, language } = req.body || {};
    const { status, body } = await handleChatMessage({ message, history, language });
    return res.status(status).json(body);
  } catch (err) {
    console.error('❌ chatController error:', err?.message);
    return res.status(500).json({
      success: false,
      message: "I'm here to listen. You can tell me more about what's on your mind.",
    });
  }
};
