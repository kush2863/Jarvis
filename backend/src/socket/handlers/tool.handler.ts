import type { Server } from 'socket.io';
import { toolRouterService } from '../../services/composio/index.js';
import { SOCKET_EVENTS } from '../events.js';
import { logger } from '../../utils/logger.js';
import type { AuthenticatedSocket } from '../index.js';

/**
 * Register tool-related socket handlers
 */
export function registerToolHandlers(_io: Server, socket: AuthenticatedSocket) {
  const userId = socket.user.id;

  // Handle tool preferences from client
  socket.on(SOCKET_EVENTS.CLIENT.TOOLS_PREFERENCES, (data: { enabledCategories: string[] }) => {
    logger.info('Tool preferences received', {
      socketId: socket.id,
      userId,
      categories: data.enabledCategories,
    });

    // Store preferences (could be used to filter tools)
    // For now we just log them
  });

  // Send available tools on connection
  sendAvailableTools(socket, userId);
}

/**
 * Send available tools to a socket
 */
async function sendAvailableTools(socket: AuthenticatedSocket, userId: string): Promise<void> {
  try {
    const toolInfos = await toolRouterService.getToolInfos(userId);

    socket.emit(SOCKET_EVENTS.SERVER.TOOLS_AVAILABLE, {
      tools: toolInfos,
    });

    logger.debug('Available tools sent to client', {
      socketId: socket.id,
      toolCount: toolInfos.length,
    });
  } catch (error) {
    logger.error('Failed to send available tools', { error, socketId: socket.id });
  }
}

/**
 * Broadcast tool execution to all connected sockets
 */
export function broadcastToolExecution(
  io: Server,
  toolName: string,
  action: string
): void {
  io.emit(SOCKET_EVENTS.SERVER.TOOL_EXECUTING, {
    id: `${toolName}_${Date.now()}`,
    toolName,
    action,
  });
}

/**
 * Broadcast tool result to all connected sockets
 */
export function broadcastToolResult(
  io: Server,
  toolName: string,
  success: boolean,
  summary: string
): void {
  if (success) {
    io.emit(SOCKET_EVENTS.SERVER.TOOL_RESULT, {
      id: `${toolName}_${Date.now()}`,
      toolName,
      success,
      summary,
    });
  } else {
    io.emit(SOCKET_EVENTS.SERVER.TOOL_ERROR, {
      id: `${toolName}_${Date.now()}`,
      toolName,
      error: summary,
    });
  }
}
