'use client';

import { useRef, useCallback, useEffect, useState } from 'react';

interface UseAudioAnalyzerReturn {
  audioLevel: number;
  frequencyData: Uint8Array | null;
  connectSource: (source: AudioNode) => void;
  disconnect: () => void;
}

export function useAudioAnalyzer(
  audioContext: AudioContext | null
): UseAudioAnalyzerReturn {
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationRef = useRef<number>();
  const [audioLevel, setAudioLevel] = useState(0);
  const [frequencyData, setFrequencyData] = useState<Uint8Array | null>(null);

  const analyze = useCallback(() => {
    if (!analyserRef.current) return;

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);

    // Calculate RMS for overall level
    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
      sum += dataArray[i] * dataArray[i];
    }
    const rms = Math.sqrt(sum / dataArray.length);
    const normalizedLevel = Math.min(rms / 128, 1);

    setAudioLevel(normalizedLevel);
    setFrequencyData(new Uint8Array(dataArray));

    animationRef.current = requestAnimationFrame(analyze);
  }, []);

  const connectSource = useCallback(
    (source: AudioNode) => {
      if (!audioContext) return;

      if (!analyserRef.current) {
        analyserRef.current = audioContext.createAnalyser();
        analyserRef.current.fftSize = 256;
        analyserRef.current.smoothingTimeConstant = 0.8;
      }

      source.connect(analyserRef.current);

      // Start analysis loop
      if (!animationRef.current) {
        animationRef.current = requestAnimationFrame(analyze);
      }
    },
    [audioContext, analyze]
  );

  const disconnect = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = undefined;
    }
    setAudioLevel(0);
    setFrequencyData(null);
  }, []);

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return {
    audioLevel,
    frequencyData,
    connectSource,
    disconnect,
  };
}
