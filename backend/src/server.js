import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import db from './config/db.js';
import { seedDatabase } from './config/seed.js';

import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import customerRoutes from './routes/customerRoutes.js';
import recommendationRoutes from './routes/recommendationRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import aiRoutes from './routes/aiRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'AI Customer Purchase Analytics & Recommendation Backend',
    timestamp: new Date().toISOString(),
    users_count: db.table('users').count(),
    products_count: db.table('products').count(),
    orders_count: db.table('orders').count()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ai', aiRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack
  });
});

// Auto-seed if database is empty
if (db.table('products').count() === 0) {
  console.log('Database empty on startup. Triggering initial seed...');
  seedDatabase().catch(err => console.error('Seed error on startup:', err));
}

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`  🚀 Backend Server running on http://localhost:${PORT}`);
  console.log(`  📊 Connected to JSON/SQLite Database Layer`);
  console.log(`====================================================`);
});
