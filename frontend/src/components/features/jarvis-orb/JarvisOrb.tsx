'use client';

import { memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useOrbAnimation } from './useOrbAnimation';
import { OrbCore } from './OrbCore';
import { OrbGlow } from './OrbGlow';
import { OrbRings } from './OrbRings';
import { AudioWaveform } from './AudioWaveform';
import { ORB_SIZES, ORB_GLOW_CLASSES, STATE_LABELS } from './orb.constants';
import type { JarvisState } from '@/types';

interface JarvisOrbProps {
  state: JarvisState;
  audioLevel?: number;
  size?: keyof typeof ORB_SIZES;
  className?: string;
  onActivate?: () => void;
}

export const JarvisOrb = memo(function JarvisOrb({
  state,
  audioLevel = 0,
  size = 'lg',
  className,
  onActivate,
}: JarvisOrbProps) {
  const animation = useOrbAnimation(state, audioLevel);
  const isActive = state !== 'idle';

  return (
    <div className={cn('relative flex flex-col items-center', className)}>
      {/* Main orb container */}
      <motion.div
        className={cn(
          'relative cursor-pointer select-none',
          ORB_SIZES[size]
        )}
        onClick={onActivate}
        whileHover={{ scale: state === 'idle' ? 1.02 : 1 }}
        whileTap={{ scale: 0.98 }}
        role="button"
        aria-label={`Jarvis is ${state}. ${state === 'idle' ? 'Click or hold Space to activate.' : ''}`}
        tabIndex={0}
      >
        {/* Glow effect layer */}
        <OrbGlow state={state} intensity={animation.glowIntensity} />

        {/* Rotating rings */}
        <OrbRings state={state} isActive={isActive} />

        {/* Core orb */}
        <div
          className={cn(
            'absolute inset-0 rounded-full transition-shadow duration-500',
            ORB_GLOW_CLASSES[state]
          )}
        >
          <OrbCore
            state={state}
            scale={animation.scale}
            transition={animation.transition}
          />
        </div>

        {/* Center icon/indicator */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <motion.div
            className="w-1/4 h-1/4 rounded-full bg-white/20"
            animate={{
              opacity: state === 'thinking' ? [0.2, 0.5, 0.2] : 0.3,
              scale: state === 'thinking' ? [1, 1.2, 1] : 1,
            }}
            transition={{
              duration: 1,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        </div>
      </motion.div>

      {/* Audio waveform visualization */}
      <AudioWaveform
        state={state}
        audioLevel={audioLevel}
        isActive={state === 'listening' || state === 'speaking'}
      />

      {/* State label */}
      <AnimatePresence mode="wait">
        <motion.div
          key={state}
          className="absolute -bottom-20 left-1/2 -translate-x-1/2"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.2 }}
        >
          <span className="text-sm font-medium text-white/60 tracking-wider uppercase">
            {STATE_LABELS[state]}
          </span>
        </motion.div>
      </AnimatePresence>

      {/* Activation hint for idle state */}
      <AnimatePresence>
        {state === 'idle' && (
          <motion.div
            className="absolute -bottom-32 left-1/2 -translate-x-1/2 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <p className="text-xs text-white/40">
              Hold <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-white/60">Space</kbd> to talk
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
