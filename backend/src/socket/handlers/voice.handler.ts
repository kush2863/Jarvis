import type { Server } from 'socket.io';
import { sttService, ttsService } from '../../services/voice/index.js';
import { agentService } from '../../services/agent/index.js';
import { conversationService } from '../../services/conversation/index.js';
import { authService } from '../../services/auth/index.js';
import { getMockCalendar } from '../../data/mockCalendar.js';
import { getMockTasks } from '../../data/mockTasks.js';
import { SOCKET_EVENTS } from '../events.js';
import { logger } from '../../utils/logger.js';
import type { JarvisState } from '../../types/index.js';
import type { AuthenticatedSocket } from '../index.js';

interface VoiceSession {
  audioChunks: Buffer[];
  isProcessing: boolean;
  isSilenced: boolean;
  pendingConfirmationId?: string;
  userId: string;
}

const sessions = new Map<string, VoiceSession>();

function emitState(socket: AuthenticatedSocket, state: JarvisState) {
  socket.emit(SOCKET_EVENTS.SERVER.JARVIS_STATE, { state });
}

export function registerVoiceHandlers(_io: Server, socket: AuthenticatedSocket) {
  const userId = socket.user.id;
  // Initialize session for this socket with user context
  sessions.set(socket.id, {
    audioChunks: [],
    isProcessing: false,
    isSilenced: false,
    userId,
  });

  // Set user ID on agent service for this session
  agentService.setUserId(userId);

  logger.info('Voice handler initialized for user', { socketId: socket.id, userId });

  socket.on(SOCKET_EVENTS.CLIENT.VOICE_START, () => {
    const session = sessions.get(socket.id);
    if (!session || session.isProcessing) return;

    session.audioChunks = [];
    session.isSilenced = false;
    logger.info('Voice recording started', { socketId: socket.id });
    emitState(socket, 'listening');
  });

  socket.on(SOCKET_EVENTS.CLIENT.VOICE_AUDIO, (chunk: ArrayBuffer) => {
    const session = sessions.get(socket.id);
    if (!session || session.isProcessing) return;

    session.audioChunks.push(Buffer.from(chunk));
  });

  socket.on(SOCKET_EVENTS.CLIENT.VOICE_END, async () => {
    const session = sessions.get(socket.id);
    if (!session || session.isProcessing || session.audioChunks.length === 0) {
      emitState(socket, 'idle');
      return;
    }

    session.isProcessing = true;

    try {
      // Transition to thinking state
      emitState(socket, 'thinking');
      socket.emit(SOCKET_EVENTS.SERVER.JARVIS_THINKING);

      // Combine audio chunks and transcribe
      const audioBuffer = Buffer.concat(session.audioChunks);
      session.audioChunks = [];

      logger.info('Transcribing audio', {
        socketId: socket.id,
        audioSize: audioBuffer.length,
      });

      const transcript = await sttService.transcribe(audioBuffer);

      if (!transcript.trim()) {
        logger.info('Empty transcript, returning to idle');
        emitState(socket, 'idle');
        session.isProcessing = false;
        return;
      }

      // Audit log for voice transcription
      authService.createAuditLog({
        userId: session.userId,
        action: 'voice.transcribe',
        resourceType: 'voice',
        metadata: {
          transcriptLength: transcript.length,
          audioSize: audioBuffer.length,
        },
      });

      // Emit user transcript
      socket.emit(SOCKET_EVENTS.SERVER.TRANSCRIPT, {
        role: 'user',
        text: transcript,
      });

      // Get or create conversation
      const conversation = conversationService.getOrCreateActiveConversation();
      conversationService.addTurn(conversation.id, 'user', transcript);

      // Check for silence before generating response
      if (session.isSilenced) {
        emitState(socket, 'idle');
        session.isProcessing = false;
        return;
      }

      // Build context from mock data
      const context = {
        calendar: getMockCalendar(),
        tasks: getMockTasks(),
      };

      // Use the agent service for tool-aware responses
      const agentResult = await agentService.processMessage(
        transcript,
        context,
        // onToolExecuting callback
        (toolName: string, action: string) => {
          emitState(socket, 'executing');
          socket.emit(SOCKET_EVENTS.SERVER.TOOL_EXECUTING, {
            id: `${toolName}_${Date.now()}`,
            toolName,
            action,
          });
        },
        // onToolResult callback
        (toolName: string, success: boolean, summary: string) => {
          if (success) {
            socket.emit(SOCKET_EVENTS.SERVER.TOOL_RESULT, {
              id: `${toolName}_${Date.now()}`,
              toolName,
              success,
              summary,
            });
          } else {
            socket.emit(SOCKET_EVENTS.SERVER.TOOL_ERROR, {
              id: `${toolName}_${Date.now()}`,
              toolName,
              error: summary,
            });
          }
        }
      );

      const response = agentResult.finalResponse;
      conversationService.addTurn(conversation.id, 'jarvis', response);

      // Check if awaiting confirmation
      if (agentResult.pendingConfirmation) {
        session.pendingConfirmationId = agentResult.pendingConfirmation.id;
        emitState(socket, 'confirming');
        socket.emit(SOCKET_EVENTS.SERVER.TOOL_AWAITING_CONFIRMATION, {
          id: agentResult.pendingConfirmation.id,
          toolName: agentResult.pendingConfirmation.toolName,
          action: agentResult.pendingConfirmation.action,
          spokenPrompt: agentResult.pendingConfirmation.spokenPrompt,
        });
      }

      // Check for silence before speaking
      if (session.isSilenced) {
        emitState(socket, 'idle');
        session.isProcessing = false;
        return;
      }

      // Transition to speaking state
      emitState(socket, 'speaking');
      socket.emit(SOCKET_EVENTS.SERVER.JARVIS_SPEAKING, { text: response });
      socket.emit(SOCKET_EVENTS.SERVER.TRANSCRIPT, {
        role: 'jarvis',
        text: response,
      });

      // Log tool usage and create audit entries
      if (agentResult.toolsExecuted.length > 0) {
        logger.info('Tools executed', {
          tools: agentResult.toolsExecuted,
          iterations: agentResult.iterations,
        });

        // Audit log for each tool executed
        for (const toolName of agentResult.toolsExecuted) {
          authService.createAuditLog({
            userId: session.userId,
            action: 'tool.execute',
            resourceType: 'tool',
            resourceId: toolName,
            metadata: {
              iterations: agentResult.iterations,
            },
          });
        }
      }

      // Stream TTS audio
      logger.info('Streaming TTS response', { responseLength: response.length });

      for await (const audioChunk of ttsService.synthesizeStream(response)) {
        if (session.isSilenced) {
          logger.info('TTS interrupted by silence');
          break;
        }
        socket.emit(SOCKET_EVENTS.SERVER.JARVIS_AUDIO, audioChunk);
      }

      // Done speaking - return to appropriate state
      socket.emit(SOCKET_EVENTS.SERVER.JARVIS_DONE);

      // If we have a pending confirmation, stay in confirming state
      if (agentResult.pendingConfirmation) {
        emitState(socket, 'confirming');
      } else {
        emitState(socket, 'idle');
      }
    } catch (error) {
      logger.error('Voice processing failed', { error, socketId: socket.id });
      socket.emit(SOCKET_EVENTS.SERVER.ERROR, {
        message: 'Failed to process voice input',
      });
      emitState(socket, 'error');

      // Reset to idle after error
      setTimeout(() => {
        emitState(socket, 'idle');
      }, 2000);
    } finally {
      session.isProcessing = false;
    }
  });

  socket.on(SOCKET_EVENTS.CLIENT.JARVIS_SILENCE, () => {
    const session = sessions.get(socket.id);
    if (session) {
      session.isSilenced = true;
      session.audioChunks = [];
    }
    logger.info('Jarvis silenced', { socketId: socket.id });
    emitState(socket, 'idle');
  });

  socket.on('disconnect', () => {
    sessions.delete(socket.id);
    logger.info('Voice session cleaned up', { socketId: socket.id });
  });
}
