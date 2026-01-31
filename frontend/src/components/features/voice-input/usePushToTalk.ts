'use client';

import { useEffect, useCallback, useRef } from 'react';
import { useJarvisStore } from '@/stores';

interface UsePushToTalkOptions {
  onStart: () => void;
  onEnd: () => void;
  key?: string;
  enabled?: boolean;
}

export function usePushToTalk({
  onStart,
  onEnd,
  key = ' ',
  enabled = true,
}: UsePushToTalkOptions) {
  const isRecording = useJarvisStore((s) => s.isRecording);
  const setRecording = useJarvisStore((s) => s.setRecording);
  const isKeyDownRef = useRef(false);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      // Ignore if typing in an input field
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (event.key === key && !event.repeat && !isKeyDownRef.current) {
        event.preventDefault();
        isKeyDownRef.current = true;
        setRecording(true);
        onStart();
      }
    },
    [enabled, key, onStart, setRecording]
  );

  const handleKeyUp = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      if (event.key === key && isKeyDownRef.current) {
        event.preventDefault();
        isKeyDownRef.current = false;
        setRecording(false);
        onEnd();
      }
    },
    [enabled, key, onEnd, setRecording]
  );

  // Handle window blur (user switches tabs while holding key)
  const handleBlur = useCallback(() => {
    if (isKeyDownRef.current) {
      isKeyDownRef.current = false;
      setRecording(false);
      onEnd();
    }
  }, [onEnd, setRecording]);

  useEffect(() => {
    if (!enabled) return;

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [enabled, handleKeyDown, handleKeyUp, handleBlur]);

  // Manual trigger for click-to-talk
  const startTalk = useCallback(() => {
    if (!enabled || isRecording) return;
    setRecording(true);
    onStart();
  }, [enabled, isRecording, onStart, setRecording]);

  const endTalk = useCallback(() => {
    if (!isRecording) return;
    setRecording(false);
    onEnd();
  }, [isRecording, onEnd, setRecording]);

  return {
    isRecording,
    startTalk,
    endTalk,
  };
}
