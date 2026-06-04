import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

import bookingRoutes from './routes/bookings.js';
import contactRoutes from './routes/contact.js';
import reviewRoutes  from './routes/reviews.js';
import adminRoutes   from './routes/admin.js';

dotenv.config();

const app  = express();
const PORT = process.env.PORT || 5000;

// Security
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: [
    process.env.CLIENT_URL || 'http://localhost:5174',
    'http://localhost:5174',
    'http://localhost:4173',
  ],
  methods: ['GET','POST','PATCH','DELETE'],
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 200,
  message: { success: false, message: 'Too many requests — try again later.' },
});
const bookingLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 15 });

app.use('/api/', limiter);
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// Health check
app.get('/health', (req, res) => res.json({
  status: 'ok', service: 'Lahore Cool Care Clinic API', version: '3.0.0',
  db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
}));

// Routes
app.use('/api/bookings', bookingLimiter, bookingRoutes);
app.use('/api/contact',  contactRoutes);
app.use('/api/reviews',  reviewRoutes);
app.use('/api/admin',    adminRoutes);

// 404
app.use('*', (req, res) => res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` }));

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: process.env.NODE_ENV === 'production' ? 'Something went wrong.' : err.message,
  });
});

// Start
const start = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/lahore-cool-care-clinic';
    await mongoose.connect(uri);
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => {
      console.log(`\n🚀 Lahore Cool Care Clinic API`);
      console.log(`   http://localhost:${PORT}`);
      console.log(`   Admin login: POST /api/admin/login`);
      console.log(`   Credentials: ${process.env.ADMIN_USERNAME||'daniyal'} / ${process.env.ADMIN_PASSWORD||'admin123'}\n`);
    });
  } catch (err) {
    console.error('❌ Startup failed:', err.message);
    process.exit(1);
  }
};

process.on('unhandledRejection', err => { console.error(err); process.exit(1); });
start();
export default app;
