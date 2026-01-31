import cors from 'cors';
import { env } from './env.js';

export const corsMiddleware = cors({
  origin:
    env.NODE_ENV === 'production'
      ? env.CORS_ORIGIN
      : ['http://localhost:3000', 'http://127.0.0.1:3000'],
  methods: ['GET', 'POST'],
  credentials: true,
});
