'use client';

import { memo, useEffect, useRef } from 'react';
import type { JarvisState } from '@/types';

interface AudioWaveformProps {
  state: JarvisState;
  audioLevel: number;
  isActive: boolean;
}

const BAR_COUNT = 32;
const MIN_HEIGHT = 2;
const MAX_HEIGHT = 40;

export const AudioWaveform = memo(function AudioWaveform({
  state,
  audioLevel,
  isActive,
}: AudioWaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const barsRef = useRef<number[]>(Array(BAR_COUNT).fill(MIN_HEIGHT));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const animate = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      const centerY = height / 2;
      const barWidth = width / BAR_COUNT;
      const gap = 2;

      // Update bar heights
      barsRef.current = barsRef.current.map((currentHeight, i) => {
        if (!isActive) {
          // Decay to minimum when inactive
          return Math.max(MIN_HEIGHT, currentHeight * 0.9);
        }

        // Generate target height based on audio level and position
        const positionFactor = 1 - Math.abs(i - BAR_COUNT / 2) / (BAR_COUNT / 2);
        const randomFactor = 0.5 + Math.random() * 0.5;
        const targetHeight =
          MIN_HEIGHT + audioLevel * MAX_HEIGHT * positionFactor * randomFactor;

        // Smooth interpolation
        return currentHeight + (targetHeight - currentHeight) * 0.3;
      });

      // Get color based on state
      let color: string;
      switch (state) {
        case 'listening':
          color = 'rgba(34, 211, 238, 0.8)';
          break;
        case 'speaking':
          color = 'rgba(59, 130, 246, 0.8)';
          break;
        default:
          color = 'rgba(14, 165, 233, 0.6)';
      }

      // Draw bars
      barsRef.current.forEach((barHeight, i) => {
        const x = i * barWidth + gap / 2;
        const halfHeight = barHeight / 2;

        // Create gradient for each bar
        const gradient = ctx.createLinearGradient(x, centerY - halfHeight, x, centerY + halfHeight);
        gradient.addColorStop(0, color);
        gradient.addColorStop(0.5, color.replace('0.8', '0.4').replace('0.6', '0.3'));
        gradient.addColorStop(1, color);

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(
          x,
          centerY - halfHeight,
          barWidth - gap,
          barHeight,
          2
        );
        ctx.fill();
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [state, audioLevel, isActive]);

  if (!isActive && state !== 'listening' && state !== 'speaking') {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      width={300}
      height={80}
      className="absolute left-1/2 -translate-x-1/2 pointer-events-none"
      style={{ bottom: '-60px' }}
    />
  );
});
