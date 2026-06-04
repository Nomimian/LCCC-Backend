import express from 'express';
import { submitReview, getApprovedReviews, getAllReviews, updateReview } from '../controllers/reviewController.js';
import { reviewValidation } from '../middleware/validation.js';

const router = express.Router();

router.post('/', reviewValidation, submitReview);
router.get('/', getApprovedReviews);
router.get('/admin', getAllReviews);
router.patch('/:id', updateReview);

export default router;
