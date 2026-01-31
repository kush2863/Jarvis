'use client';

import { useRef, useCallback, useState } from 'react';

interface UseAudioStreamReturn {
  isPlaying: boolean;
  audioLevel: number;
  queueAudio: (chunk: ArrayBuffer) => Promise<void>;
  clearQueue: () => void;
  setVolume: (volume: number) => void;
}

export function useAudioStream(): UseAudioStreamReturn {
  const audioContextRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const queueRef = useRef<AudioBuffer[]>([]);
  const isPlayingRef = useRef(false);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationRef = useRef<number>();

  const [isPlaying, setIsPlaying] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);

  const initAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();

      // Create gain node for volume control
      gainNodeRef.current = audioContextRef.current.createGain();
      gainNodeRef.current.connect(audioContextRef.current.destination);

      // Create analyser for visualization
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      analyserRef.current.connect(gainNodeRef.current);
    }
    return audioContextRef.current;
  }, []);

  const analyzeAudio = useCallback(() => {
    if (!analyserRef.current) return;

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);

    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
      sum += dataArray[i] * dataArray[i];
    }
    const rms = Math.sqrt(sum / dataArray.length);
    setAudioLevel(Math.min(rms / 128, 1));

    if (isPlayingRef.current) {
      animationRef.current = requestAnimationFrame(analyzeAudio);
    }
  }, []);

  const playNext = useCallback(async () => {
    if (isPlayingRef.current || queueRef.current.length === 0) return;

    const audioContext = initAudioContext();
    if (audioContext.state === 'suspended') {
      await audioContext.resume();
    }

    isPlayingRef.current = true;
    setIsPlaying(true);

    // Start audio analysis
    animationRef.current = requestAnimationFrame(analyzeAudio);

    while (queueRef.current.length > 0) {
      const buffer = queueRef.current.shift();
      if (!buffer) continue;

      const source = audioContext.createBufferSource();
      source.buffer = buffer;
      source.connect(analyserRef.current!);

      await new Promise<void>((resolve) => {
        source.onended = () => resolve();
        source.start(0);
      });
    }

    // Stop analysis
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    isPlayingRef.current = false;
    setIsPlaying(false);
    setAudioLevel(0);
  }, [initAudioContext, analyzeAudio]);

  const queueAudio = useCallback(
    async (chunk: ArrayBuffer) => {
      try {
        const audioContext = initAudioContext();
        const audioBuffer = await audioContext.decodeAudioData(chunk.slice(0));
        queueRef.current.push(audioBuffer);

        if (!isPlayingRef.current) {
          playNext();
        }
      } catch (error) {
        console.error('Failed to decode audio:', error);
      }
    },
    [initAudioContext, playNext]
  );

  const clearQueue = useCallback(() => {
    queueRef.current = [];
    isPlayingRef.current = false;
    setIsPlaying(false);
    setAudioLevel(0);

    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
  }, []);

  const setVolume = useCallback((volume: number) => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = Math.max(0, Math.min(1, volume));
    }
  }, []);

  return {
    isPlaying,
    audioLevel,
    queueAudio,
    clearQueue,
    setVolume,
  };
}
