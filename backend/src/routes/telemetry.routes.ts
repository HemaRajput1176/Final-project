import { Router } from 'express';
import { listTelemetry, createTelemetry, getTelemetry } from '../controllers/telemetry.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

// All telemetry routes require authentication
router.use(requireAuth);

router.get('/', listTelemetry);
router.post('/', createTelemetry);
router.get('/:id', getTelemetry);

export default router;
