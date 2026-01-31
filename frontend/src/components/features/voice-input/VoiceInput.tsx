'use client';

import { memo, useCallback, useEffect } from 'react';
import { useSocket } from '@/hooks/useSocket';
import { useVoiceRecorder } from './useVoiceRecorder';
import { usePushToTalk } from './usePushToTalk';
import { useJarvisStore } from '@/stores';

interface VoiceInputProps {
  enabled?: boolean;
}

export const VoiceInput = memo(function VoiceInput({ enabled = true }: VoiceInputProps) {
  const jarvisState = useJarvisStore((s) => s.state);
  const setAudioLevel = useJarvisStore((s) => s.setAudioLevel);
  const isConnected = useJarvisStore((s) => s.isConnected);

  const { sendVoiceStart, sendVoiceAudio, sendVoiceEnd, silenceJarvis } = useSocket();

  const canRecord = enabled && isConnected && jarvisState === 'idle';

  const { audioLevel, startRecording, stopRecording } =
    useVoiceRecorder({
      onAudioChunk: (chunk) => {
        sendVoiceAudio(chunk);
      },
      onError: (error) => {
        console.error('Recording error:', error);
      },
    });

  // Sync audio level with store
  useEffect(() => {
    setAudioLevel(audioLevel);
  }, [audioLevel, setAudioLevel]);

  const handleStart = useCallback(async () => {
    if (!canRecord) return;
    sendVoiceStart();
    await startRecording();
  }, [canRecord, sendVoiceStart, startRecording]);

  const handleEnd = useCallback(async () => {
    await stopRecording();
    sendVoiceEnd();
  }, [stopRecording, sendVoiceEnd]);

  usePushToTalk({
    onStart: handleStart,
    onEnd: handleEnd,
    key: ' ',
    enabled: canRecord,
  });

  // Handle escape to silence Jarvis
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && jarvisState === 'speaking') {
        silenceJarvis();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [jarvisState, silenceJarvis]);

  // This component doesn't render anything - it just handles voice input
  return null;
});
