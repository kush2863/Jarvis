'use client';

import { memo } from 'react';
import { motion } from 'framer-motion';
import type { JarvisState } from '@/types';

interface OrbRingsProps {
  state: JarvisState;
  isActive: boolean;
}

const RING_COLORS: Record<JarvisState, string> = {
  idle: 'border-jarvis-cyan/30',
  listening: 'border-jarvis-cyan-bright/40',
  thinking: 'border-jarvis-amber/40',
  speaking: 'border-jarvis-blue/40',
  error: 'border-red-500/30',
  executing: 'border-purple-500/40',
  confirming: 'border-amber-400/50',
};

export const OrbRings = memo(function OrbRings({ state, isActive }: OrbRingsProps) {
  const ringColor = RING_COLORS[state];

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Inner ring */}
      <motion.div
        className={`absolute inset-[-15%] rounded-full border ${ringColor}`}
        animate={{
          rotate: isActive ? 360 : 0,
          opacity: isActive ? [0.3, 0.6, 0.3] : 0.2,
        }}
        transition={{
          rotate: {
            duration: 20,
            repeat: Infinity,
            ease: 'linear',
          },
          opacity: {
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          },
        }}
        style={{
          borderStyle: 'dashed',
          borderWidth: '1px',
        }}
      />

      {/* Middle ring */}
      <motion.div
        className={`absolute inset-[-30%] rounded-full border ${ringColor}`}
        animate={{
          rotate: isActive ? -360 : 0,
          opacity: isActive ? [0.2, 0.4, 0.2] : 0.1,
        }}
        transition={{
          rotate: {
            duration: 30,
            repeat: Infinity,
            ease: 'linear',
          },
          opacity: {
            duration: 3,
            repeat: Infinity,
            ease: 'easeInOut',
          },
        }}
        style={{
          borderWidth: '1px',
        }}
      />

      {/* Outer ring */}
      <motion.div
        className={`absolute inset-[-45%] rounded-full border ${ringColor}`}
        animate={{
          rotate: isActive ? 360 : 0,
          opacity: isActive ? [0.1, 0.3, 0.1] : 0.05,
        }}
        transition={{
          rotate: {
            duration: 40,
            repeat: Infinity,
            ease: 'linear',
          },
          opacity: {
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut',
          },
        }}
        style={{
          borderStyle: 'dotted',
          borderWidth: '1px',
        }}
      />

      {/* Accent dots on middle ring */}
      {isActive && (
        <>
          {[0, 90, 180, 270].map((angle) => (
            <motion.div
              key={angle}
              className="absolute w-2 h-2 rounded-full bg-jarvis-cyan"
              style={{
                left: '50%',
                top: '50%',
                marginLeft: '-4px',
                marginTop: '-4px',
              }}
              animate={{
                x: Math.cos((angle * Math.PI) / 180) * 100,
                y: Math.sin((angle * Math.PI) / 180) * 100,
                opacity: [0.3, 0.8, 0.3],
              }}
              transition={{
                x: { duration: 0 },
                y: { duration: 0 },
                opacity: {
                  duration: 1.5,
                  repeat: Infinity,
                  delay: angle / 360,
                },
              }}
            />
          ))}
        </>
      )}
    </div>
  );
});
