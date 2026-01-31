'use client';

import { memo } from 'react';
import { GradientOrbs } from './GradientOrbs';
import { ParticleField } from './ParticleField';

export const AmbientBackground = memo(function AmbientBackground() {
  return (
    <div className="fixed inset-0 bg-jarvis-bg overflow-hidden">
      {/* Subtle grid pattern */}
      <div className="absolute inset-0 grid-bg opacity-50" />

      {/* Floating gradient orbs */}
      <GradientOrbs />

      {/* Particle field with connections */}
      <ParticleField />

      {/* Radial vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at center, transparent 0%, rgba(10, 10, 15, 0.4) 60%, rgba(10, 10, 15, 0.8) 100%)',
        }}
      />
    </div>
  );
});
