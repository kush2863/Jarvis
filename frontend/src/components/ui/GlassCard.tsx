'use client';

import { memo, forwardRef } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';

interface GlassCardProps extends HTMLMotionProps<'div'> {
  variant?: 'default' | 'bright';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const paddingClasses = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};

export const GlassCard = memo(
  forwardRef<HTMLDivElement, GlassCardProps>(function GlassCard(
    { className, variant = 'default', padding = 'md', children, ...props },
    ref
  ) {
    return (
      <motion.div
        ref={ref}
        className={cn(
          'rounded-xl',
          variant === 'default' ? 'glass' : 'glass-bright',
          paddingClasses[padding],
          className
        )}
        {...props}
      >
        {children}
      </motion.div>
    );
  })
);
