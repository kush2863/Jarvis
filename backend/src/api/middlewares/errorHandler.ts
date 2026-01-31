import type { ErrorRequestHandler } from 'express';
import { ApiError } from '../../utils/ApiError.js';
import { logger } from '../../utils/logger.js';
import { env } from '../../config/env.js';

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  logger.error('Error', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
    });
  }

  return res.status(500).json({
    success: false,
    error:
      env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
  });
};
