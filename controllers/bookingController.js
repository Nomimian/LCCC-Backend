import Booking from '../models/Booking.js';
import { sendBookingConfirmation } from '../middleware/emailService.js';

// @desc    Create a new booking
// @route   POST /api/bookings
// @access  Public
export const createBooking = async (req, res) => {
  try {
    const { name, phone, service, area, date, time, message } = req.body;

    const booking = await Booking.create({
      name,
      phone,
      service,
      area,
      date: new Date(date),
      time,
      message,
    });

    // Send confirmation emails (non-blocking)
    sendBookingConfirmation(booking).catch(console.error);

    res.status(201).json({
      success: true,
      message: 'Booking confirmed! We will contact you within 30 minutes.',
      data: {
        id: booking._id,
        name: booking.name,
        service: booking.service,
        date: booking.date,
        time: booking.time,
        status: booking.status,
      },
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create booking. Please try again or call us directly.',
    });
  }
};

// @desc    Get all bookings (admin)
// @route   GET /api/bookings
// @access  Admin
export const getBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 20, date } = req.query;
    const query = {};

    if (status) query.status = status;
    if (date) {
      const start = new Date(date);
      const end = new Date(date);
      end.setDate(end.getDate() + 1);
      query.date = { $gte: start, $lt: end };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [bookings, total] = await Promise.all([
      Booking.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      Booking.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: bookings,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Public (with booking id)
export const getBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, data: booking });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Update booking status (admin)
// @route   PATCH /api/bookings/:id/status
// @access  Admin
export const updateBookingStatus = async (req, res) => {
  try {
    const { status, assignedTechnician, notes, totalAmount } = req.body;
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status, assignedTechnician, notes, totalAmount },
      { new: true, runValidators: true }
    );
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, data: booking });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get booking stats (admin dashboard)
// @route   GET /api/bookings/stats
// @access  Admin
export const getBookingStats = async (req, res) => {
  try {
    const [statusCounts, serviceBreakdown, recentBookings] = await Promise.all([
      Booking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Booking.aggregate([{ $group: { _id: '$service', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      Booking.find().sort({ createdAt: -1 }).limit(5).select('name service status date createdAt'),
    ]);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayBookings = await Booking.countDocuments({ createdAt: { $gte: today } });

    res.json({
      success: true,
      data: { statusCounts, serviceBreakdown, recentBookings, todayBookings },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
