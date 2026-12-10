import express from 'express';
import {
  getAllArticles,
  getArticleById,
  getAdminArticles,
  createArticle,
  updateArticle,
  toggleArticleStatus,
  deleteArticle,
  getArticleStats
} from '../controllers/articleController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getAllArticles);
router.get('/:id', getArticleById);

// Admin routes
router.get('/admin/all', protect, adminOnly, getAdminArticles);
router.get('/admin/stats', protect, adminOnly, getArticleStats);
router.post('/admin/create', protect, adminOnly, createArticle);
router.put('/admin/:id', protect, adminOnly, updateArticle);
router.patch('/admin/:id/status', protect, adminOnly, toggleArticleStatus);
router.delete('/admin/:id', protect, adminOnly, deleteArticle);

export default router;
