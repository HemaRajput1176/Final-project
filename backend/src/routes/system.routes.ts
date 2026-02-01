import { Router } from 'express';
import { health, stats } from '../controllers/system.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

// Public health check
router.get('/health', health);

// Protected system stats
router.get('/stats', requireAuth, stats);

export default router;
