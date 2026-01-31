'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import type { VoiceRecorderState } from '@/types';

interface UseVoiceRecorderOptions {
  onAudioData?: (data: Blob) => void;
  onAudioChunk?: (chunk: ArrayBuffer) => void;
  onError?: (error: Error) => void;
  sampleRate?: number;
}

interface UseVoiceRecorderReturn {
  state: VoiceRecorderState;
  isRecording: boolean;
  error: Error | null;
  audioLevel: number;
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<Blob | null>;
  cancelRecording: () => void;
}

export function useVoiceRecorder(
  options: UseVoiceRecorderOptions = {}
): UseVoiceRecorderReturn {
  const { onAudioData, onAudioChunk, onError, sampleRate = 16000 } = options;

  const [state, setState] = useState<VoiceRecorderState>('idle');
  const [error, setError] = useState<Error | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animationFrameRef = useRef<number>();

  // Cleanup function
  const cleanup = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    analyserRef.current = null;
    mediaRecorderRef.current = null;
    chunksRef.current = [];
    setAudioLevel(0);
  }, []);

  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  // Analyze audio level
  const analyzeAudioLevel = useCallback(() => {
    if (!analyserRef.current) return;

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);

    // Calculate RMS of frequency data
    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
      sum += dataArray[i] * dataArray[i];
    }
    const rms = Math.sqrt(sum / dataArray.length);
    const normalizedLevel = Math.min(rms / 128, 1); // Normalize to 0-1

    setAudioLevel(normalizedLevel);

    if (state === 'recording') {
      animationFrameRef.current = requestAnimationFrame(analyzeAudioLevel);
    }
  }, [state]);

  const startRecording = useCallback(async () => {
    try {
      setState('requesting');
      setError(null);

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      streamRef.current = stream;

      // Set up audio analysis
      audioContextRef.current = new AudioContext();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      source.connect(analyserRef.current);

      // Set up MediaRecorder
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus',
      });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
          onAudioData?.(event.data);

          // Convert blob to ArrayBuffer for streaming
          event.data.arrayBuffer().then((buffer) => {
            onAudioChunk?.(buffer);
          });
        }
      };

      mediaRecorder.onerror = () => {
        const err = new Error('Recording failed');
        setState('error');
        setError(err);
        onError?.(err);
      };

      // Start recording with 100ms timeslices for streaming
      mediaRecorder.start(100);
      setState('recording');

      // Start audio level analysis
      animationFrameRef.current = requestAnimationFrame(analyzeAudioLevel);
    } catch (err) {
      const error =
        err instanceof Error ? err : new Error('Failed to start recording');
      setState('error');
      setError(error);
      onError?.(error);
    }
  }, [onAudioData, onAudioChunk, onError, sampleRate, analyzeAudioLevel]);

  const stopRecording = useCallback(async (): Promise<Blob | null> => {
    return new Promise((resolve) => {
      const mediaRecorder = mediaRecorderRef.current;

      if (!mediaRecorder || mediaRecorder.state === 'inactive') {
        cleanup();
        setState('idle');
        resolve(null);
        return;
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        cleanup();
        setState('idle');
        resolve(blob);
      };

      mediaRecorder.stop();
    });
  }, [cleanup]);

  const cancelRecording = useCallback(() => {
    const mediaRecorder = mediaRecorderRef.current;
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
    }
    cleanup();
    setState('idle');
  }, [cleanup]);

  return {
    state,
    isRecording: state === 'recording',
    error,
    audioLevel,
    startRecording,
    stopRecording,
    cancelRecording,
  };
}
