import Review from '../models/Review.js';

// @desc    Submit a review
// @route   POST /api/reviews
// @access  Public
export const submitReview = async (req, res) => {
  try {
    const { name, location, rating, text, service } = req.body;

    const review = await Review.create({
      name,
      location,
      rating: parseInt(rating),
      text,
      service,
      isApproved: false, // Admin must approve
    });

    res.status(201).json({
      success: true,
      message: 'Thank you for your review! It will appear after moderation.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to submit review.' });
  }
};

// @desc    Get approved reviews
// @route   GET /api/reviews
// @access  Public
export const getApprovedReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ isApproved: true })
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(20);

    const avgRating = reviews.length
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : 5.0;

    res.json({
      success: true,
      data: reviews,
      meta: { total: reviews.length, avgRating: parseFloat(avgRating) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get all reviews (admin)
// @route   GET /api/reviews/admin
// @access  Admin
export const getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 });
    res.json({ success: true, data: reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Approve / feature a review (admin)
// @route   PATCH /api/reviews/:id
// @access  Admin
export const updateReview = async (req, res) => {
  try {
    const review = await Review.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    res.json({ success: true, data: review });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
