import { body, validationResult } from 'express-validator';

// Helper to catch validation errors
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

// Booking validation rules
export const bookingValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ max: 100 }).withMessage('Name too long'),
  body('phone')
    .trim()
    .notEmpty().withMessage('Phone number is required')
    .matches(/^[\d\s+\-()]{10,20}$/).withMessage('Invalid phone number'),
  body('service')
    .notEmpty().withMessage('Service is required')
    .isIn(['AC Installation', 'AC Repair', 'AC Maintenance', 'Gas Charging', 'Electrical Repairs', 'Annual Contracts'])
    .withMessage('Invalid service type'),
  body('area')
    .trim()
    .notEmpty().withMessage('Area is required'),
  body('date')
    .notEmpty().withMessage('Date is required')
    .isISO8601().withMessage('Invalid date format')
    .custom((value) => {
      const date = new Date(value);
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      if (date < tomorrow) throw new Error('Booking date must be at least tomorrow');
      return true;
    }),
  body('time')
    .notEmpty().withMessage('Time is required')
    .isIn(['8:00 AM', '10:00 AM', '12:00 PM', '2:00 PM', '4:00 PM', '6:00 PM'])
    .withMessage('Invalid time slot'),
  body('message')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Message too long'),
  validate,
];

// Contact validation rules
export const contactValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('phone').optional().trim(),
  body('message')
    .trim()
    .notEmpty().withMessage('Message is required')
    .isLength({ max: 1000 }).withMessage('Message too long'),
  validate,
];

// Review validation rules
export const reviewValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('rating')
    .notEmpty().withMessage('Rating is required')
    .isInt({ min: 1, max: 5 }).withMessage('Rating must be 1-5'),
  body('text')
    .trim()
    .notEmpty().withMessage('Review text is required')
    .isLength({ max: 500 }).withMessage('Review too long'),
  validate,
];
