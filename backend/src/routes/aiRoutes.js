import express from 'express';
import {
  analyzeCustomer,
  explainRecommendation,
  getBusinessInsights,
  chatWithAI
} from '../controllers/aiController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.post('/analyze-customer', protect, analyzeCustomer);
router.post('/explain-recommendation', explainRecommendation);
router.get('/business-insights', protect, adminOnly, getBusinessInsights);
router.post('/chat', chatWithAI);

export default router;
