import jwt from 'jsonwebtoken';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { env } from '../../config/env.js';
import { logger } from '../../utils/logger.js';
import { ApiError } from '../../utils/ApiError.js';

// ============================================================================
// Types
// ============================================================================

export interface JWTPayload {
  sub: string; // User ID
  email?: string;
  role?: string;
  aud?: string;
  exp?: number;
  iat?: number;
}

export interface AuthUser {
  id: string;
  email?: string;
  role?: string;
}

export interface AuditLogEntry {
  userId: string | null;
  action: string;
  resourceType: string;
  resourceId?: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
}

// ============================================================================
// Auth Service
// ============================================================================

class AuthService {
  private supabase: SupabaseClient;
  private jwtSecret: string;

  constructor() {
    this.supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    this.jwtSecret = env.SUPABASE_JWT_SECRET;
  }

  /**
   * Verify a JWT token and return the payload
   * @throws ApiError if token is invalid or expired
   */
  verifyToken(token: string): JWTPayload {
    try {
      const decoded = jwt.verify(token, this.jwtSecret, {
        algorithms: ['HS256'],
      }) as JWTPayload;

      if (!decoded.sub) {
        throw ApiError.unauthorized('Invalid token: missing subject');
      }

      return decoded;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        logger.debug('Token expired', { error: error.message });
        throw ApiError.unauthorized('Token expired');
      }
      if (error instanceof jwt.JsonWebTokenError) {
        logger.debug('Invalid token', { error: error.message });
        throw ApiError.unauthorized('Invalid token');
      }
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error('Token verification failed', { error });
      throw ApiError.unauthorized('Token verification failed');
    }
  }

  /**
   * Extract bearer token from Authorization header
   */
  extractBearerToken(authHeader: string | undefined): string | null {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    return authHeader.substring(7);
  }

  /**
   * Get user from payload
   */
  getUserFromPayload(payload: JWTPayload): AuthUser {
    return {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
    };
  }

  /**
   * Verify token and return user
   * Convenience method combining extraction, verification, and user extraction
   */
  verifyAndGetUser(authHeader: string | undefined): AuthUser {
    const token = this.extractBearerToken(authHeader);
    if (!token) {
      throw ApiError.unauthorized('No authorization token provided');
    }
    const payload = this.verifyToken(token);
    return this.getUserFromPayload(payload);
  }

  /**
   * Create an audit log entry
   */
  async createAuditLog(entry: AuditLogEntry): Promise<void> {
    try {
      const { error } = await this.supabase.rpc('create_audit_log', {
        p_user_id: entry.userId,
        p_action: entry.action,
        p_resource_type: entry.resourceType,
        p_resource_id: entry.resourceId || null,
        p_metadata: entry.metadata || {},
        p_ip_address: entry.ipAddress || null,
        p_user_agent: entry.userAgent || null,
      });

      if (error) {
        // Log but don't throw - audit logging shouldn't break the main flow
        logger.error('Failed to create audit log', { error, entry });
      } else {
        logger.debug('Audit log created', {
          action: entry.action,
          resourceType: entry.resourceType,
          userId: entry.userId,
        });
      }
    } catch (error) {
      logger.error('Audit log error', { error, entry });
    }
  }

  /**
   * Get user profile from database
   */
  async getUserProfile(userId: string): Promise<{
    id: string;
    displayName: string | null;
    voicePreferences: Record<string, unknown>;
    notificationPreferences: Record<string, unknown>;
  } | null> {
    try {
      const { data, error } = await this.supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // No rows found
          return null;
        }
        logger.error('Failed to get user profile', { error, userId });
        return null;
      }

      return {
        id: data.id,
        displayName: data.display_name,
        voicePreferences: data.voice_preferences || {},
        notificationPreferences: data.notification_preferences || {},
      };
    } catch (error) {
      logger.error('Get user profile error', { error, userId });
      return null;
    }
  }

  /**
   * Update user profile
   */
  async updateUserProfile(
    userId: string,
    updates: {
      displayName?: string;
      voicePreferences?: Record<string, unknown>;
      notificationPreferences?: Record<string, unknown>;
    }
  ): Promise<boolean> {
    try {
      const updateData: Record<string, unknown> = {};
      if (updates.displayName !== undefined) {
        updateData.display_name = updates.displayName;
      }
      if (updates.voicePreferences !== undefined) {
        updateData.voice_preferences = updates.voicePreferences;
      }
      if (updates.notificationPreferences !== undefined) {
        updateData.notification_preferences = updates.notificationPreferences;
      }

      const { error } = await this.supabase
        .from('user_profiles')
        .update(updateData)
        .eq('id', userId);

      if (error) {
        logger.error('Failed to update user profile', { error, userId });
        return false;
      }

      return true;
    } catch (error) {
      logger.error('Update user profile error', { error, userId });
      return false;
    }
  }
}

export const authService = new AuthService();
