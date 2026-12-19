import express from 'express';
import { getServices, createService, getHostServices } from '../controllers/serviceController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();
router.get('/', getServices);
router.get('/host/my-services', protect, authorizeRoles('host'), getHostServices);
router.post('/', protect, authorizeRoles('host'), createService);
export default router;
