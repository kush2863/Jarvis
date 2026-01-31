'use client';

import { memo } from 'react';
import { motion } from 'framer-motion';
import { ToolStatusBadge } from './ToolStatusBadge';
import type { ToolExecution } from '@/types';

// ============================================================================
// Types
// ============================================================================

interface ToolCardProps {
  execution: ToolExecution;
}

// ============================================================================
// Helpers
// ============================================================================

function formatTime(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

function getToolIcon(toolName: string): string {
  const lowerName = toolName.toLowerCase();

  if (lowerName.includes('gmail') || lowerName.includes('email')) return 'mail';
  if (lowerName.includes('github')) return 'code';
  if (lowerName.includes('slack')) return 'message';
  if (lowerName.includes('calendar')) return 'calendar';
  if (lowerName.includes('hackernews') || lowerName.includes('news')) return 'news';
  if (lowerName.includes('notion')) return 'note';
  if (lowerName.includes('linear') || lowerName.includes('jira')) return 'task';

  return 'tool';
}

// Simple icon components
const Icons: Record<string, React.FC<{ className?: string }>> = {
  mail: ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  ),
  code: ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="16,18 22,12 16,6" />
      <polyline points="8,6 2,12 8,18" />
    </svg>
  ),
  message: ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  calendar: ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  news: ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
      <path d="M18 14h-8" />
      <path d="M15 18h-5" />
      <path d="M10 6h8v4h-8V6Z" />
    </svg>
  ),
  note: ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z" />
      <path d="M15 3v4a2 2 0 0 0 2 2h4" />
    </svg>
  ),
  task: ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  ),
  tool: ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    </svg>
  ),
};

// ============================================================================
// Component
// ============================================================================

export const ToolCard = memo(function ToolCard({ execution }: ToolCardProps) {
  const iconType = getToolIcon(execution.toolName);
  const Icon = Icons[iconType] || Icons.tool;

  const isActive =
    execution.status === 'executing' || execution.status === 'awaiting_confirmation';

  return (
    <motion.div
      className={`
        relative p-3 rounded-lg border transition-colors
        ${
          isActive
            ? 'bg-white/5 border-white/20'
            : 'bg-white/[0.02] border-white/10 hover:bg-white/5'
        }
      `}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
    >
      {/* Active indicator */}
      {isActive && (
        <motion.div
          className="absolute left-0 top-0 bottom-0 w-0.5 bg-purple-500 rounded-l-lg"
          layoutId="active-indicator"
        />
      )}

      <div className="flex items-start gap-3">
        {/* Icon */}
        <div
          className={`
            flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center
            ${isActive ? 'bg-purple-500/20 text-purple-400' : 'bg-white/10 text-white/60'}
          `}
        >
          <Icon className="w-4 h-4" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-medium text-white truncate">
              {execution.toolName}
            </h4>
            <ToolStatusBadge status={execution.status} />
          </div>

          <p className="text-xs text-white/50 mt-0.5">{execution.action}</p>

          {/* Summary or Error */}
          {(execution.summary || execution.error) && (
            <p
              className={`text-xs mt-2 ${
                execution.error ? 'text-red-400' : 'text-white/70'
              }`}
            >
              {execution.error || execution.summary}
            </p>
          )}

          {/* Timestamp */}
          <p className="text-[10px] text-white/30 mt-1">
            {formatTime(execution.timestamp)}
          </p>
        </div>
      </div>
    </motion.div>
  );
});

ToolCard.displayName = 'ToolCard';
