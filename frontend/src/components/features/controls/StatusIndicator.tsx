'use client';

import { memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useJarvisStore, selectIsConnected, selectJarvisState } from '@/stores';
import type { JarvisState } from '@/types';

const STATE_MESSAGES: Record<JarvisState, string> = {
  idle: 'Ready',
  listening: 'Listening...',
  thinking: 'Thinking...',
  speaking: 'Speaking',
  error: 'Error occurred',
  executing: 'Executing...',
  confirming: 'Confirm?',
};

export const StatusIndicator = memo(function StatusIndicator() {
  const isConnected = useJarvisStore(selectIsConnected);
  const jarvisState = useJarvisStore(selectJarvisState);

  const statusColor = isConnected
    ? jarvisState === 'error'
      ? 'bg-red-500'
      : 'bg-green-500'
    : 'bg-yellow-500';

  const statusText = isConnected
    ? STATE_MESSAGES[jarvisState]
    : 'Connecting...';

  return (
    <div className="fixed top-6 right-6 flex items-center gap-3">
      <AnimatePresence mode="wait">
        <motion.span
          key={statusText}
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 5 }}
          className="text-sm text-white/50"
        >
          {statusText}
        </motion.span>
      </AnimatePresence>

      <motion.div
        className={`w-2.5 h-2.5 rounded-full ${statusColor}`}
        animate={{
          scale: jarvisState === 'idle' && isConnected ? [1, 1] : [1, 1.2, 1],
          opacity: isConnected ? 1 : [0.5, 1, 0.5],
        }}
        transition={{
          duration: isConnected ? 1.5 : 0.8,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    </div>
  );
});
