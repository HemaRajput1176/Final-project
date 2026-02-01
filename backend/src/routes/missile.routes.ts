// src/routes/missile.routes.ts
import { Router } from 'express';
import { createMissile, getAllMissiles } from '../controllers/missile.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

// All missile routes require authentication
router.use(requireAuth);

router.post('/', createMissile);
router.get('/', getAllMissiles);

export default router;
