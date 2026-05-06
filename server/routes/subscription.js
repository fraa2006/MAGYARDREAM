import { Router } from 'express';
import { createCheckoutSession, verifySession, upgrade, cancel } from '../controllers/subscriptionController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.post('/create-checkout-session', protect, createCheckoutSession);
router.get('/verify-session', protect, verifySession);
router.post('/upgrade', protect, upgrade);
router.post('/cancel', protect, cancel);
export default router;
