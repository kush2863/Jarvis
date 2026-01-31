import type { JarvisState } from '@/types';

export const ORB_COLORS: Record<JarvisState, string> = {
  idle: 'bg-gradient-to-br from-jarvis-cyan to-jarvis-cyan-dim',
  listening: 'bg-gradient-to-br from-jarvis-cyan-bright to-jarvis-cyan',
  thinking: 'bg-gradient-to-br from-jarvis-amber to-orange-600',
  speaking: 'bg-gradient-to-br from-jarvis-blue to-blue-600',
  error: 'bg-gradient-to-br from-red-500 to-red-700',
  executing: 'bg-gradient-to-br from-purple-500 to-purple-700',
  confirming: 'bg-gradient-to-br from-amber-400 to-amber-600',
};

export const ORB_GLOW_CLASSES: Record<JarvisState, string> = {
  idle: 'orb-glow-idle',
  listening: 'orb-glow-listening',
  thinking: 'orb-glow-thinking',
  speaking: 'orb-glow-speaking',
  error: 'orb-glow-idle',
  executing: 'orb-glow-executing',
  confirming: 'orb-glow-confirming',
};

export const ORB_SIZES = {
  sm: 'w-32 h-32',
  md: 'w-48 h-48',
  lg: 'w-64 h-64',
  xl: 'w-80 h-80',
} as const;

export const STATE_LABELS: Record<JarvisState, string> = {
  idle: 'Ready',
  listening: 'Listening...',
  thinking: 'Processing...',
  speaking: 'Speaking',
  error: 'Error',
  executing: 'Executing...',
  confirming: 'Confirm?',
};
