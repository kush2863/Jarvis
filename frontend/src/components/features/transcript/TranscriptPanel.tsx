'use client';

import { memo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui';
import { TranscriptItem } from './TranscriptItem';
import { useJarvisStore, selectTranscript } from '@/stores';

interface TranscriptPanelProps {
  isOpen?: boolean;
}

export const TranscriptPanel = memo(function TranscriptPanel({
  isOpen = true,
}: TranscriptPanelProps) {
  const transcript = useJarvisStore(selectTranscript);
  const clearTranscript = useJarvisStore((s) => s.clearTranscript);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcript]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 50 }}
          transition={{ duration: 0.3 }}
          className="fixed right-6 top-20 bottom-20 w-80"
        >
          <GlassCard
            variant="bright"
            padding="none"
            className="h-full flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <h3 className="text-sm font-medium text-white/80">Transcript</h3>
              {transcript.length > 0 && (
                <button
                  onClick={clearTranscript}
                  className="text-xs text-white/40 hover:text-white/60 transition-colors"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-4"
            >
              {transcript.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <p className="text-sm text-white/30">No messages yet</p>
                  <p className="text-xs text-white/20 mt-1">
                    Hold Space to start talking
                  </p>
                </div>
              ) : (
                transcript.map((turn) => (
                  <TranscriptItem key={turn.id} turn={turn} />
                ))
              )}
            </div>

            {/* Footer hint */}
            <div className="px-4 py-2 border-t border-white/10">
              <p className="text-xs text-white/30 text-center">
                {transcript.length} message{transcript.length !== 1 ? 's' : ''}
              </p>
            </div>
          </GlassCard>
        </motion.div>
      )}
    </AnimatePresence>
  );
});
