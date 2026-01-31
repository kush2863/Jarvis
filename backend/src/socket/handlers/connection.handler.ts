import type { Server } from 'socket.io';
import { logger } from '../../utils/logger.js';
import { authService } from '../../services/auth/index.js';
import type { AuthenticatedSocket } from '../index.js';

export function registerConnectionHandlers(_io: Server, socket: AuthenticatedSocket) {
  const userId = socket.user.id;

  logger.info('Client connected', {
    socketId: socket.id,
    userId,
    address: socket.handshake.address,
  });

  // Handle ping for connection health
  socket.on('ping', () => {
    socket.emit('pong');
  });

  socket.on('disconnect', (reason) => {
    logger.info('Client disconnected', {
      socketId: socket.id,
      userId,
      reason,
    });

    // Audit log for disconnect
    authService.createAuditLog({
      userId,
      action: 'socket.disconnect',
      resourceType: 'socket',
      resourceId: socket.id,
      metadata: { reason },
    });
  });

  socket.on('error', (error) => {
    logger.error('Socket error', {
      socketId: socket.id,
      error: error.message,
    });
  });
}
