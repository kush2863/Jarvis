import { Router } from 'express';
import healthRoutes from './health.routes.js';
import voiceRoutes from './voice.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/voice', voiceRoutes);

export default router;
