import express from 'express';
import {
  getRecommendations,
  generateRecommendations,
  getPopularRecommendations
} from '../controllers/recommendationController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/popular', getPopularRecommendations);
router.get('/:customerId', getRecommendations);
router.post('/generate', generateRecommendations);

export default router;
