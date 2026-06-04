import express from 'express';
import {
  createBooking,
  getBookings,
  getBooking,
  updateBookingStatus,
  getBookingStats,
} from '../controllers/bookingController.js';
import { bookingValidation } from '../middleware/validation.js';

const router = express.Router();

// Public routes
router.post('/', bookingValidation, createBooking);
router.get('/:id', getBooking);

// Admin routes (add auth middleware in production)
router.get('/', getBookings);
router.get('/admin/stats', getBookingStats);
router.patch('/:id/status', updateBookingStatus);

export default router;
