import express from 'express';
const router = express.Router();

import * as ArticleController from '../controllers/articleController.js';
import { protect } from '../middleware/dbAuthMiddleware.js';

// Consultation publique
router.get('/', ArticleController.getAllArticles);
router.get('/my-articles', protect, ArticleController.getMyArticles);
router.get('/:id', ArticleController.getArticleById);

// Operations d'ecriture protegees par authentification JWT
router.post('/', protect, ArticleController.createArticle);
router.put('/:id', protect, ArticleController.updateArticle);
router.delete('/:id', protect, ArticleController.deleteArticle);

export default router;