'use client';

import { memo } from 'react';
import { motion } from 'framer-motion';
import type { JarvisState } from '@/types';

interface OrbGlowProps {
  state: JarvisState;
  intensity: number;
}

const GLOW_COLORS: Record<JarvisState, string> = {
  idle: 'rgba(14, 165, 233, 0.4)',
  listening: 'rgba(34, 211, 238, 0.5)',
  thinking: 'rgba(245, 158, 11, 0.4)',
  speaking: 'rgba(59, 130, 246, 0.5)',
  error: 'rgba(239, 68, 68, 0.4)',
  executing: 'rgba(139, 92, 246, 0.5)',  // Purple
  confirming: 'rgba(245, 158, 11, 0.6)', // Amber (brighter)
};

export const OrbGlow = memo(function OrbGlow({ state, intensity }: OrbGlowProps) {
  const color = GLOW_COLORS[state];

  return (
    <>
      {/* Outer glow */}
      <motion.div
        className="absolute rounded-full"
        style={{
          inset: '-50%',
          background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
        }}
        animate={{
          opacity: [0.5 * intensity, 0.8 * intensity, 0.5 * intensity],
          scale: [1, 1.1, 1],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Inner glow ring */}
      <motion.div
        className="absolute rounded-full"
        style={{
          inset: '-20%',
          background: `radial-gradient(circle, transparent 40%, ${color} 70%, transparent 100%)`,
        }}
        animate={{
          opacity: [0.3 * intensity, 0.6 * intensity, 0.3 * intensity],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    </>
  );
});
