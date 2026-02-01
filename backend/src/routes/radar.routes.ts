import { Router } from 'express';
import { listRadar, createRadarObject } from '../controllers/radar.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

// All radar routes require authentication
router.use(requireAuth);

router.get('/', listRadar);
router.post('/', createRadarObject);

export default router;
