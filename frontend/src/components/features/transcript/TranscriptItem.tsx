'use client';

import { memo } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { ConversationTurn } from '@/types';

interface TranscriptItemProps {
  turn: ConversationTurn;
}

export const TranscriptItem = memo(function TranscriptItem({
  turn,
}: TranscriptItemProps) {
  const isJarvis = turn.role === 'jarvis';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('flex gap-3', isJarvis ? 'flex-row' : 'flex-row-reverse')}
    >
      {/* Avatar */}
      <div
        className={cn(
          'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium',
          isJarvis
            ? 'bg-jarvis-cyan/20 text-jarvis-cyan'
            : 'bg-white/10 text-white/60'
        )}
      >
        {isJarvis ? 'J' : 'U'}
      </div>

      {/* Message */}
      <div
        className={cn(
          'flex-1 rounded-xl px-4 py-3 text-sm',
          isJarvis
            ? 'bg-jarvis-cyan/10 text-white/90'
            : 'bg-white/5 text-white/80'
        )}
      >
        <p className="leading-relaxed">{turn.text}</p>
        <span className="text-xs text-white/30 mt-2 block">
          {new Date(turn.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      </div>
    </motion.div>
  );
});
