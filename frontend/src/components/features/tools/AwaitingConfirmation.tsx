'use client';

import { memo } from 'react';
import { motion } from 'framer-motion';
import type { ConfirmationRequest } from '@/types';

// ============================================================================
// Types
// ============================================================================

interface AwaitingConfirmationProps {
  confirmation: ConfirmationRequest;
}

// ============================================================================
// Component
// ============================================================================

export const AwaitingConfirmation = memo(function AwaitingConfirmation({
  confirmation,
}: AwaitingConfirmationProps) {
  return (
    <motion.div
      className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.3 }}
    >
      <div className="relative px-6 py-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl backdrop-blur-xl">
        {/* Pulsing border */}
        <motion.div
          className="absolute inset-0 rounded-2xl border-2 border-amber-500/50"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        />

        {/* Content */}
        <div className="relative flex items-center gap-4">
          {/* Microphone icon */}
          <motion.div
            className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <svg
              className="w-5 h-5 text-amber-400"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
              <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
            </svg>
          </motion.div>

          {/* Text */}
          <div className="flex flex-col">
            <span className="text-xs text-amber-400/80 uppercase tracking-wider">
              Awaiting Confirmation
            </span>
            <span className="text-sm text-white/90 mt-0.5">
              Say <span className="text-amber-400 font-medium">&quot;yes&quot;</span> or{' '}
              <span className="text-amber-400 font-medium">&quot;no&quot;</span>
            </span>
          </div>

          {/* Tool info */}
          <div className="ml-4 pl-4 border-l border-white/10">
            <span className="text-xs text-white/50">{confirmation.toolName}</span>
            <span className="text-xs text-white/30 ml-2">{confirmation.action}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
});

AwaitingConfirmation.displayName = 'AwaitingConfirmation';
