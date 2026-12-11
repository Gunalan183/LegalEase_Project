import express from 'express';
import { legalAssistant } from '../controllers/aiController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/legal-assistant', protect, legalAssistant);

export default router;
