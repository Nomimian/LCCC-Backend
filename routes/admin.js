import express from 'express';
import { adminLogin, getDashboardStats } from '../controllers/adminController.js';
import { protect } from '../middleware/auth.js';
import Booking from '../models/Booking.js';
import Contact from '../models/Contact.js';

const router = express.Router();

// Auth
router.post('/login', adminLogin);

// Dashboard
router.get('/stats', protect, getDashboardStats);

// ── Bookings (admin) ──────────────────────────────────────────────────────────
router.get('/bookings', protect, async (req, res) => {
  try {
    const { status, search, page = 1, limit = 15, date } = req.query;
    const query = {};

    if (status && status !== 'all') query.status = status;
    if (date) {
      const d = new Date(date);
      const next = new Date(d); next.setDate(next.getDate() + 1);
      query.date = { $gte: d, $lt: next };
    }
    if (search) {
      query.$or = [
        { name:    { $regex: search, $options: 'i' } },
        { phone:   { $regex: search, $options: 'i' } },
        { service: { $regex: search, $options: 'i' } },
        { area:    { $regex: search, $options: 'i' } },
      ];
    }

    const skip  = (parseInt(page) - 1) * parseInt(limit);
    const [bookings, total] = await Promise.all([
      Booking.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      Booking.countDocuments(query),
    ]);

    res.json({ success: true, data: bookings, pagination: { total, page: +page, pages: Math.ceil(total / +limit) } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/bookings/:id', protect, async (req, res) => {
  try {
    const b = await Booking.findById(req.params.id);
    if (!b) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: b });
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.patch('/bookings/:id', protect, async (req, res) => {
  try {
    const allowed = ['status', 'assignedTechnician', 'notes', 'totalAmount'];
    const update  = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) update[k] = req.body[k]; });
    const b = await Booking.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!b) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: b });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/bookings/:id', protect, async (req, res) => {
  try {
    await Booking.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Deleted' });
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ── Messages (admin) ──────────────────────────────────────────────────────────
router.get('/messages', protect, async (req, res) => {
  try {
    const { status, page = 1, limit = 15 } = req.query;
    const query = status && status !== 'all' ? { status } : {};
    const skip  = (parseInt(page) - 1) * parseInt(limit);
    const [msgs, total] = await Promise.all([
      Contact.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      Contact.countDocuments(query),
    ]);
    res.json({ success: true, data: msgs, pagination: { total, page: +page, pages: Math.ceil(total / +limit) } });
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.patch('/messages/:id', protect, async (req, res) => {
  try {
    const m = await Contact.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!m) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: m });
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.delete('/messages/:id', protect, async (req, res) => {
  try {
    await Contact.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Deleted' });
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
