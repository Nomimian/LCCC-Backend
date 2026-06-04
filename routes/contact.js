import express from 'express';
import { submitContact, getContacts, updateContactStatus } from '../controllers/contactController.js';
import { contactValidation } from '../middleware/validation.js';

const router = express.Router();

router.post('/', contactValidation, submitContact);
router.get('/', getContacts);
router.patch('/:id/status', updateContactStatus);

export default router;
