import type { Request, Response, NextFunction } from 'express';
import { authService, type AuthUser } from '../../services/auth/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { logger } from '../../utils/logger.js';

// ============================================================================
// Extend Express Request type to include user
// ============================================================================

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

// ============================================================================
// Auth Middleware - Requires valid JWT
// ============================================================================

/**
 * Middleware that requires a valid JWT token in the Authorization header.
 * Attaches the authenticated user to req.user.
 * Returns 401 if token is missing or invalid.
 */
export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = authService.verifyAndGetUser(req.headers.authorization);
    req.user = user;

    logger.debug('User authenticated', { userId: user.id });
    next();
  } catch (error) {
    if (error instanceof ApiError) {
      res.status(error.statusCode).json({
        success: false,
        error: error.message,
      });
      return;
    }

    logger.error('Auth middleware error', { error });
    res.status(401).json({
      success: false,
      error: 'Authentication failed',
    });
  }
}

// ============================================================================
// Optional Auth Middleware - Continues if no token
// ============================================================================

/**
 * Middleware that optionally authenticates if a token is present.
 * If token is present and valid, attaches user to req.user.
 * If token is missing, continues without user.
 * If token is present but invalid, returns 401.
 */
export async function optionalAuthMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;

  // No token provided - continue without user
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next();
    return;
  }

  // Token provided - validate it
  try {
    const user = authService.verifyAndGetUser(authHeader);
    req.user = user;
    logger.debug('User optionally authenticated', { userId: user.id });
    next();
  } catch (error) {
    // Token was provided but is invalid - reject
    if (error instanceof ApiError) {
      res.status(error.statusCode).json({
        success: false,
        error: error.message,
      });
      return;
    }

    logger.error('Optional auth middleware error', { error });
    res.status(401).json({
      success: false,
      error: 'Invalid authentication token',
    });
  }
}

// ============================================================================
// Helper to get user ID from request (with default fallback)
// ============================================================================

/**
 * Get user ID from request, with optional fallback.
 * Useful for services that need user context.
 */
export function getUserId(req: Request, fallback?: string): string | undefined {
  return req.user?.id || fallback;
}

/**
 * Get user ID from request, throwing if not authenticated.
 */
export function requireUserId(req: Request): string {
  if (!req.user?.id) {
    throw ApiError.unauthorized('User ID required');
  }
  return req.user.id;
}
