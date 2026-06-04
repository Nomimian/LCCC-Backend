import jwt from 'jsonwebtoken';
import Booking from '../models/Booking.js';
import Contact from '../models/Contact.js';

// @desc    Admin login
// @route   POST /api/admin/login
// @access  Public
export const adminLogin = async (req, res) => {
  try {
    const { username, password } = req.body;

    const validUser = username === (process.env.ADMIN_USERNAME || 'daniyal');
    const validPass = password === (process.env.ADMIN_PASSWORD || 'admin123');

    if (!validUser || !validPass) {
      return res.status(401).json({ success: false, message: 'Invalid username or password.' });
    }

    const token = jwt.sign(
      { username, role: 'admin' },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      success: true,
      token,
      admin: { username, role: 'admin' },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get full dashboard stats
// @route   GET /api/admin/stats
// @access  Protected
export const getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const todayStart = new Date(now.setHours(0, 0, 0, 0));
    const weekStart  = new Date(); weekStart.setDate(weekStart.getDate() - 7);
    const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0,0,0,0);

    const [
      totalBookings,
      todayBookings,
      weekBookings,
      monthBookings,
      pendingBookings,
      confirmedBookings,
      completedBookings,
      cancelledBookings,
      unreadMessages,
      recentBookings,
      serviceBreakdown,
      areaBreakdown,
      dailyBookings,
    ] = await Promise.all([
      Booking.countDocuments(),
      Booking.countDocuments({ createdAt: { $gte: todayStart } }),
      Booking.countDocuments({ createdAt: { $gte: weekStart } }),
      Booking.countDocuments({ createdAt: { $gte: monthStart } }),
      Booking.countDocuments({ status: 'pending' }),
      Booking.countDocuments({ status: 'confirmed' }),
      Booking.countDocuments({ status: 'completed' }),
      Booking.countDocuments({ status: 'cancelled' }),
      Contact.countDocuments({ status: 'unread' }),
      Booking.find().sort({ createdAt: -1 }).limit(8).select('name phone service area date time status createdAt message'),
      Booking.aggregate([
        { $group: { _id: '$service', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
      Booking.aggregate([
        { $group: { _id: '$area', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 },
      ]),
      Booking.aggregate([
        { $match: { createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } },
        { $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        }},
        { $sort: { _id: 1 } },
      ]),
    ]);

    res.json({
      success: true,
      data: {
        overview: { totalBookings, todayBookings, weekBookings, monthBookings, unreadMessages },
        byStatus:  { pendingBookings, confirmedBookings, completedBookings, cancelledBookings },
        recentBookings,
        serviceBreakdown,
        areaBreakdown,
        dailyBookings,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
