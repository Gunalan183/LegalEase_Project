import express from 'express';
import {
  sendMessage,
  getConversations,
  getThread
} from '../controllers/messageController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/', sendMessage);
router.get('/conversations', getConversations);
router.get('/thread/:userId', getThread);

export default router;
