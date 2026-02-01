import { Router } from 'express';
import missileRoutes from './missile.routes';
import telemetryRoutes from './telemetry.routes';
import radarRoutes from './radar.routes';
import systemRoutes from './system.routes';
import authRoutes from './auth.routes';

const router = Router();

router.use('/missiles', missileRoutes);
router.use('/telemetry', telemetryRoutes);
router.use('/radar', radarRoutes);
router.use('/system', systemRoutes);
router.use('/auth', authRoutes);

export default router;
