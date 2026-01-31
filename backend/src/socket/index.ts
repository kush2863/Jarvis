import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import { authService, type AuthUser } from '../services/auth/index.js';
import {
  registerVoiceHandlers,
  registerConnectionHandlers,
  registerToolHandlers,
} from './handlers/index.js';
import type { ServerToClientEvents, ClientToServerEvents } from '../types/index.js';

// ============================================================================
// Extend Socket type to include authenticated user
// ============================================================================

export interface AuthenticatedSocket extends Socket<ClientToServerEvents, ServerToClientEvents> {
  user: AuthUser;
}

// ============================================================================
// Socket.io Setup with Authentication
// ============================================================================

export function setupSocketIO(httpServer: HttpServer): Server {
  const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
    cors: {
      origin:
        env.NODE_ENV === 'production'
          ? env.CORS_ORIGIN
          : ['http://localhost:3000', 'http://127.0.0.1:3000'],
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
    maxHttpBufferSize: 5e6, // 5MB for audio chunks
  });

  // ============================================================================
  // Authentication Middleware
  // ============================================================================

  io.use((socket, next) => {
    const token = socket.handshake.auth.token as string | undefined;

    // In development, allow unauthenticated connections with a warning
    if (!token) {
      if (env.NODE_ENV === 'development') {
        logger.warn('Socket connection without auth token (development mode)', {
          socketId: socket.id,
        });
        // Attach a default user for development
        (socket as AuthenticatedSocket).user = {
          id: env.DEFAULT_USER_ID,
          email: 'dev@localhost',
          role: 'authenticated',
        };
        return next();
      }
      logger.warn('Socket connection rejected: no auth token', { socketId: socket.id });
      return next(new Error('Authentication required'));
    }

    try {
      const payload = authService.verifyToken(token);
      const user = authService.getUserFromPayload(payload);

      // Attach user to socket
      (socket as AuthenticatedSocket).user = user;

      logger.info('Socket authenticated', {
        socketId: socket.id,
        userId: user.id,
      });

      // Create audit log for connection
      authService.createAuditLog({
        userId: user.id,
        action: 'socket.connect',
        resourceType: 'socket',
        resourceId: socket.id,
        metadata: {
          transport: socket.conn.transport.name,
        },
      });

      next();
    } catch (error) {
      logger.warn('Socket authentication failed', {
        socketId: socket.id,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      next(new Error('Invalid authentication token'));
    }
  });

  // ============================================================================
  // Connection Handler
  // ============================================================================

  io.on('connection', (socket) => {
    const authSocket = socket as AuthenticatedSocket;

    registerConnectionHandlers(io, authSocket);
    registerVoiceHandlers(io, authSocket);
    registerToolHandlers(io, authSocket);
  });

  logger.info('Socket.io initialized with authentication');

  return io;
}

export { SOCKET_EVENTS } from './events.js';
