'use client';

import { useEffect, useCallback, useRef } from 'react';
import { connectSocket, disconnectSocket, getSocket, SOCKET_EVENTS } from '@/lib/socket';
import { useJarvisStore, useToolStore } from '@/stores';
import { useAuthStore } from '@/stores/authStore';
import type {
  JarvisState,
  Briefing,
  ToolExecution,
  ConfirmationRequest,
} from '@/types';
import type {
  ToolExecutingEvent,
  ToolResultEvent,
  ToolErrorEvent,
  ToolAwaitingConfirmationEvent,
  ToolsAvailableEvent,
} from '@/types/socket.types';

export function useSocket() {
  const setState = useJarvisStore((s) => s.setState);
  const setConnected = useJarvisStore((s) => s.setConnected);
  const addTranscriptTurn = useJarvisStore((s) => s.addTranscriptTurn);
  const setBriefing = useJarvisStore((s) => s.setBriefing);
  const setAudioPlaying = useJarvisStore((s) => s.setAudioPlaying);

  // Tool store actions
  const setAvailableTools = useToolStore((s) => s.setAvailableTools);
  const addExecution = useToolStore((s) => s.addExecution);
  const updateExecution = useToolStore((s) => s.updateExecution);
  const setPendingConfirmation = useToolStore((s) => s.setPendingConfirmation);

  const audioContextRef = useRef<AudioContext | null>(null);
  const audioQueueRef = useRef<AudioBuffer[]>([]);
  const isPlayingRef = useRef(false);

  // Initialize audio context
  const initAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }
    return audioContextRef.current;
  }, []);

  // Play queued audio buffers
  const playNextAudio = useCallback(async () => {
    if (isPlayingRef.current || audioQueueRef.current.length === 0) return;

    const audioContext = initAudioContext();
    if (audioContext.state === 'suspended') {
      await audioContext.resume();
    }

    isPlayingRef.current = true;
    setAudioPlaying(true);

    while (audioQueueRef.current.length > 0) {
      const buffer = audioQueueRef.current.shift();
      if (!buffer) continue;

      const source = audioContext.createBufferSource();
      source.buffer = buffer;
      source.connect(audioContext.destination);

      await new Promise<void>((resolve) => {
        source.onended = () => resolve();
        source.start(0);
      });
    }

    isPlayingRef.current = false;
    setAudioPlaying(false);
  }, [initAudioContext, setAudioPlaying]);

  // Decode and queue audio chunk
  const handleAudioChunk = useCallback(
    async (chunk: ArrayBuffer) => {
      try {
        const audioContext = initAudioContext();
        const audioBuffer = await audioContext.decodeAudioData(chunk.slice(0));
        audioQueueRef.current.push(audioBuffer);

        if (!isPlayingRef.current) {
          playNextAudio();
        }
      } catch (error) {
        console.error('Failed to decode audio chunk:', error);
      }
    },
    [initAudioContext, playNextAudio]
  );

  // Clear audio queue
  const clearAudioQueue = useCallback(() => {
    audioQueueRef.current = [];
    isPlayingRef.current = false;
    setAudioPlaying(false);
  }, [setAudioPlaying]);

  // Get auth state
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAuthLoading = useAuthStore((s) => s.isLoading);

  useEffect(() => {
    // Don't connect until auth is loaded and user is authenticated
    if (isAuthLoading || !isAuthenticated) {
      return;
    }

    let isMounted = true;

    const initSocket = async () => {
      const socket = await connectSocket();

      if (!socket || !isMounted) return;

      socket.on('connect', () => {
        console.log('Socket connected');
        setConnected(true);
      });

      socket.on('disconnect', () => {
        console.log('Socket disconnected');
        setConnected(false);
        clearAudioQueue();
      });

      socket.on('connect_error', (error) => {
        console.error('Socket connection error:', error.message);
        setConnected(false);
      });

      socket.on(SOCKET_EVENTS.SERVER.JARVIS_STATE, ({ state }) => {
        setState(state as JarvisState);
        if (state === 'idle') {
          clearAudioQueue();
        }
      });

      socket.on(SOCKET_EVENTS.SERVER.TRANSCRIPT, ({ role, text }) => {
        addTranscriptTurn({
          id: crypto.randomUUID(),
          role,
          text,
          timestamp: new Date(),
        });
      });

      socket.on(SOCKET_EVENTS.SERVER.JARVIS_AUDIO, (chunk) => {
        handleAudioChunk(chunk);
      });

      socket.on(SOCKET_EVENTS.SERVER.JARVIS_DONE, () => {
        // Audio will finish playing naturally
      });

      socket.on(SOCKET_EVENTS.SERVER.PROACTIVE_ALERT, ({ briefing }) => {
        setBriefing(briefing as Briefing);
      });

      socket.on(SOCKET_EVENTS.SERVER.ERROR, ({ message }) => {
        console.error('Socket error:', message);
        setState('error');
      });

      // Tool events
      socket.on(SOCKET_EVENTS.SERVER.TOOLS_AVAILABLE, (data: ToolsAvailableEvent) => {
        setAvailableTools(data.tools);
      });

      socket.on(SOCKET_EVENTS.SERVER.TOOL_EXECUTING, (data: ToolExecutingEvent) => {
        const execution: ToolExecution = {
          id: data.id,
          toolName: data.toolName,
          action: data.action,
          status: 'executing',
          timestamp: new Date(),
        };
        addExecution(execution);
      });

      socket.on(SOCKET_EVENTS.SERVER.TOOL_RESULT, (data: ToolResultEvent) => {
        updateExecution(data.id, {
          status: 'completed',
          summary: data.summary,
        });
      });

      socket.on(SOCKET_EVENTS.SERVER.TOOL_ERROR, (data: ToolErrorEvent) => {
        updateExecution(data.id, {
          status: 'failed',
          error: data.error,
        });
      });

      socket.on(
        SOCKET_EVENTS.SERVER.TOOL_AWAITING_CONFIRMATION,
        (data: ToolAwaitingConfirmationEvent) => {
          const confirmation: ConfirmationRequest = {
            id: data.id,
            toolName: data.toolName,
            action: data.action,
            spokenPrompt: data.spokenPrompt,
          };
          setPendingConfirmation(confirmation);

          // Also add as execution
          addExecution({
            id: data.id,
            toolName: data.toolName,
            action: data.action,
            status: 'awaiting_confirmation',
            timestamp: new Date(),
          });
        }
      );
    };

    initSocket();

    return () => {
      isMounted = false;
      disconnectSocket();
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
    };
  }, [
    isAuthenticated,
    isAuthLoading,
    setState,
    setConnected,
    addTranscriptTurn,
    setBriefing,
    handleAudioChunk,
    clearAudioQueue,
    setAvailableTools,
    addExecution,
    updateExecution,
    setPendingConfirmation,
  ]);

  const sendVoiceStart = useCallback(() => {
    const socket = getSocket();
    if (socket?.connected) {
      socket.emit(SOCKET_EVENTS.CLIENT.VOICE_START);
    }
  }, []);

  const sendVoiceAudio = useCallback((chunk: ArrayBuffer) => {
    const socket = getSocket();
    if (socket?.connected) {
      socket.emit(SOCKET_EVENTS.CLIENT.VOICE_AUDIO, chunk);
    }
  }, []);

  const sendVoiceEnd = useCallback(() => {
    const socket = getSocket();
    if (socket?.connected) {
      socket.emit(SOCKET_EVENTS.CLIENT.VOICE_END);
    }
  }, []);

  const silenceJarvis = useCallback(() => {
    const socket = getSocket();
    if (socket?.connected) {
      socket.emit(SOCKET_EVENTS.CLIENT.JARVIS_SILENCE);
    }
    clearAudioQueue();
  }, [clearAudioQueue]);

  return {
    sendVoiceStart,
    sendVoiceAudio,
    sendVoiceEnd,
    silenceJarvis,
  };
}
