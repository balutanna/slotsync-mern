import express from 'express';
import {
  getAvailableSlots,
  createBooking,
  getMyBookings,
  cancelBooking,
  getHostDashboard,
} from '../controllers/bookingController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();
router.get('/slots', getAvailableSlots);
router.post('/', protect, createBooking);
router.get('/my-bookings', protect, getMyBookings);
router.get('/host/dashboard', protect, authorizeRoles('host'), getHostDashboard);
router.patch('/:id/cancel', protect, cancelBooking);
export default router;
