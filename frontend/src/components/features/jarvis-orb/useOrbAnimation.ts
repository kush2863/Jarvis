import { useMemo } from 'react';
import type { JarvisState } from '@/types';

interface OrbAnimationConfig {
  scale: number[];
  opacity: number[];
  rotate: number[];
  glowIntensity: number;
  pulseSpeed: number;
  transition: {
    duration: number;
    ease: string;
    repeat?: number;
  };
}

export function useOrbAnimation(
  state: JarvisState,
  audioLevel: number = 0
): OrbAnimationConfig {
  return useMemo(() => {
    const baseConfig: OrbAnimationConfig = {
      scale: [1, 1],
      opacity: [1, 1],
      rotate: [0, 0],
      glowIntensity: 1,
      pulseSpeed: 4,
      transition: {
        duration: 4,
        ease: 'easeInOut',
        repeat: Infinity,
      },
    };

    switch (state) {
      case 'idle':
        return {
          ...baseConfig,
          scale: [1, 1.03, 1],
          opacity: [0.9, 1, 0.9],
          glowIntensity: 0.8,
          pulseSpeed: 4,
        };

      case 'listening':
        // Audio-reactive scaling
        const audioScale = 1 + audioLevel * 0.15;
        return {
          ...baseConfig,
          scale: [audioScale, audioScale * 1.05, audioScale],
          opacity: [1, 1, 1],
          glowIntensity: 1 + audioLevel * 0.5,
          pulseSpeed: 0.5,
          transition: {
            duration: 0.15,
            ease: 'linear',
            repeat: Infinity,
          },
        };

      case 'thinking':
        return {
          ...baseConfig,
          scale: [1, 1.02, 1],
          opacity: [0.95, 1, 0.95],
          rotate: [0, 360],
          glowIntensity: 1.2,
          pulseSpeed: 2,
          transition: {
            duration: 3,
            ease: 'linear',
            repeat: Infinity,
          },
        };

      case 'speaking':
        // Audio-reactive for playback
        const speakScale = 1 + audioLevel * 0.1;
        return {
          ...baseConfig,
          scale: [speakScale, speakScale * 1.02, speakScale],
          opacity: [1, 1, 1],
          glowIntensity: 1.3 + audioLevel * 0.3,
          pulseSpeed: 0.3,
          transition: {
            duration: 0.2,
            ease: 'easeOut',
            repeat: Infinity,
          },
        };

      case 'error':
        return {
          ...baseConfig,
          scale: [1, 0.98, 1],
          opacity: [1, 0.8, 1],
          glowIntensity: 0.6,
          pulseSpeed: 0.5,
        };

      case 'executing':
        return {
          ...baseConfig,
          scale: [1, 1.05, 1],
          opacity: [0.9, 1, 0.9],
          rotate: [0, 360],
          glowIntensity: 1.4,
          pulseSpeed: 1.5,
          transition: {
            duration: 2,
            ease: 'linear',
            repeat: Infinity,
          },
        };

      case 'confirming':
        return {
          ...baseConfig,
          scale: [1, 1.08, 1],
          opacity: [0.85, 1, 0.85],
          glowIntensity: 1.5,
          pulseSpeed: 0.8,
          transition: {
            duration: 1.2,
            ease: 'easeInOut',
            repeat: Infinity,
          },
        };

      default:
        return baseConfig;
    }
  }, [state, audioLevel]);
}
