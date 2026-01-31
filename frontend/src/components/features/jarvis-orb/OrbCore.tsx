'use client';

import { memo } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { ORB_COLORS } from './orb.constants';
import type { JarvisState } from '@/types';

interface OrbCoreProps {
  state: JarvisState;
  scale: number[];
  transition: {
    duration: number;
    ease: string;
    repeat?: number;
  };
}

export const OrbCore = memo(function OrbCore({
  state,
  scale,
  transition,
}: OrbCoreProps) {
  return (
    <motion.div
      className={cn(
        'absolute inset-0 rounded-full',
        ORB_COLORS[state]
      )}
      animate={{ scale }}
      transition={transition}
    >
      {/* Inner highlight */}
      <div
        className="absolute inset-[15%] rounded-full opacity-60"
        style={{
          background:
            'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.4) 0%, transparent 60%)',
        }}
      />

      {/* Surface texture */}
      <div
        className="absolute inset-0 rounded-full opacity-30"
        style={{
          background:
            'radial-gradient(circle at 70% 70%, transparent 30%, rgba(0,0,0,0.3) 100%)',
        }}
      />
    </motion.div>
  );
});
