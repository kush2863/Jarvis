'use client';

import { memo } from 'react';
import { motion } from 'framer-motion';
import type { ToolExecutionStatus } from '@/types';

// ============================================================================
// Types
// ============================================================================

interface ToolStatusBadgeProps {
  status: ToolExecutionStatus;
  size?: 'sm' | 'md';
}

// ============================================================================
// Status Config
// ============================================================================

const STATUS_CONFIG: Record<
  ToolExecutionStatus,
  { label: string; color: string; bgColor: string; animate: boolean }
> = {
  pending: {
    label: 'Pending',
    color: 'text-gray-400',
    bgColor: 'bg-gray-400/20',
    animate: false,
  },
  executing: {
    label: 'Running',
    color: 'text-purple-400',
    bgColor: 'bg-purple-400/20',
    animate: true,
  },
  awaiting_confirmation: {
    label: 'Confirm?',
    color: 'text-amber-400',
    bgColor: 'bg-amber-400/20',
    animate: true,
  },
  confirmed: {
    label: 'Confirmed',
    color: 'text-green-400',
    bgColor: 'bg-green-400/20',
    animate: false,
  },
  rejected: {
    label: 'Cancelled',
    color: 'text-red-400',
    bgColor: 'bg-red-400/20',
    animate: false,
  },
  completed: {
    label: 'Done',
    color: 'text-green-400',
    bgColor: 'bg-green-400/20',
    animate: false,
  },
  failed: {
    label: 'Failed',
    color: 'text-red-400',
    bgColor: 'bg-red-400/20',
    animate: false,
  },
};

// ============================================================================
// Component
// ============================================================================

export const ToolStatusBadge = memo(function ToolStatusBadge({
  status,
  size = 'sm',
}: ToolStatusBadgeProps) {
  const config = STATUS_CONFIG[status];

  const sizeClasses = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1';

  return (
    <motion.span
      className={`
        inline-flex items-center gap-1.5 rounded-full font-medium
        ${config.color} ${config.bgColor} ${sizeClasses}
      `}
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      {config.animate && (
        <motion.span
          className={`w-1.5 h-1.5 rounded-full ${config.color.replace('text-', 'bg-')}`}
          animate={{ opacity: [1, 0.4, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
        />
      )}
      {config.label}
    </motion.span>
  );
});

ToolStatusBadge.displayName = 'ToolStatusBadge';
