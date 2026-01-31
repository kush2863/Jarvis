import rateLimit from 'express-rate-limit';
import { env } from '../../config/env.js';

export const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: env.RATE_LIMIT_MAX,
  message: { success: false, error: 'Too many requests' },
  standardHeaders: true,
  legacyHeaders: false,
});

export const voiceLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // Higher limit for voice endpoints
  message: { success: false, error: 'Voice rate limit exceeded' },
  standardHeaders: true,
  legacyHeaders: false,
});
