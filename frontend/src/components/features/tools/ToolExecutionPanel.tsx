'use client';

import { memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ToolCard } from './ToolCard';
import { useToolStore, selectExecutions, selectIsPanelOpen } from '@/stores';

// ============================================================================
// Component
// ============================================================================

export const ToolExecutionPanel = memo(function ToolExecutionPanel() {
  const executions = useToolStore(selectExecutions);
  const isPanelOpen = useToolStore(selectIsPanelOpen);
  const togglePanel = useToolStore((state) => state.togglePanel);

  if (executions.length === 0) return null;

  return (
    <>
      {/* Toggle Button */}
      <motion.button
        onClick={togglePanel}
        className={`
          fixed right-4 top-20 z-40 px-3 py-2 rounded-lg
          bg-white/5 border border-white/10 backdrop-blur-sm
          hover:bg-white/10 transition-colors
          flex items-center gap-2
        `}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        {/* Tool icon */}
        <svg
          className="w-4 h-4 text-purple-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>

        <span className="text-xs text-white/70">
          {executions.length} action{executions.length !== 1 ? 's' : ''}
        </span>

        {/* Chevron */}
        <motion.svg
          className="w-3 h-3 text-white/50"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          animate={{ rotate: isPanelOpen ? 180 : 0 }}
        >
          <polyline points="6 9 12 15 18 9" />
        </motion.svg>
      </motion.button>

      {/* Panel */}
      <AnimatePresence>
        {isPanelOpen && (
          <motion.div
            className="fixed right-4 top-32 z-30 w-80"
            initial={{ opacity: 0, x: 20, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
          >
            <div className="bg-black/80 border border-white/10 rounded-xl backdrop-blur-xl overflow-hidden">
              {/* Header */}
              <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
                <h3 className="text-sm font-medium text-white">Tool Activity</h3>
                <button
                  onClick={() => useToolStore.getState().clearExecutions()}
                  className="text-xs text-white/40 hover:text-white/70 transition-colors"
                >
                  Clear
                </button>
              </div>

              {/* Executions List */}
              <div className="max-h-96 overflow-y-auto p-2 space-y-2">
                <AnimatePresence mode="popLayout">
                  {executions.map((execution) => (
                    <ToolCard key={execution.id} execution={execution} />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
});

ToolExecutionPanel.displayName = 'ToolExecutionPanel';
