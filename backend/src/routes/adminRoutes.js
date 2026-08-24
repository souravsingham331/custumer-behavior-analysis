import express from 'express';
import multer from 'multer';
import os from 'os';
import {
  getDashboardSummary,
  getModelEvaluationMetrics,
  handleDatasetUpload
} from '../controllers/adminController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();
const upload = multer({ dest: os.tmpdir() });

router.get('/dashboard', protect, adminOnly, getDashboardSummary);
router.get('/sales', protect, adminOnly, getDashboardSummary);
router.get('/metrics', protect, adminOnly, getModelEvaluationMetrics);
router.post('/dataset/upload', protect, adminOnly, upload.single('dataset'), handleDatasetUpload);

export default router;
