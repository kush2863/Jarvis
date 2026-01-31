import express from 'express';
import helmet from 'helmet';
import { corsMiddleware } from './config/cors.js';
import { errorHandler, requestLogger, apiLimiter } from './api/middlewares/index.js';
import apiRoutes from './api/routes/index.js';

const app = express();

// Security middleware
app.use(helmet());
app.use(corsMiddleware);

// Request parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Logging
app.use(requestLogger);

// Rate limiting
app.use('/api', apiLimiter);

// API routes
app.use('/api', apiRoutes);

// Error handling
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Not found',
  });
});

export default app;
