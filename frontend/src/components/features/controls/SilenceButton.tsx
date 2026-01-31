'use client';

import { memo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useJarvisStore, selectJarvisState } from '@/stores';
import { getSocket, SOCKET_EVENTS } from '@/lib/socket';

export const SilenceButton = memo(function SilenceButton() {
  const jarvisState = useJarvisStore(selectJarvisState);
  const silence = useJarvisStore((s) => s.silence);

  const isVisible = jarvisState === 'speaking';

  const handleSilence = useCallback(() => {
    const socket = getSocket();
    if (socket?.connected) {
      socket.emit(SOCKET_EVENTS.CLIENT.JARVIS_SILENCE);
    }
    silence();
  }, [silence]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          onClick={handleSilence}
          className="fixed bottom-24 right-8 px-4 py-2 bg-red-500/20 hover:bg-red-500/30
                     border border-red-500/40 rounded-lg text-red-400 text-sm font-medium
                     transition-colors flex items-center gap-2"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"
            />
          </svg>
          <span>Silence</span>
          <kbd className="px-1.5 py-0.5 bg-red-500/20 rounded text-xs">Esc</kbd>
        </motion.button>
      )}
    </AnimatePresence>
  );
});
