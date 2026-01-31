'use client';

import { memo } from 'react';
import { motion } from 'framer-motion';

const orbs = [
  {
    id: 1,
    color: 'from-cyan-500/20 to-cyan-600/10',
    size: 'w-[600px] h-[600px]',
    position: 'top-[-200px] left-[-200px]',
    delay: 0,
  },
  {
    id: 2,
    color: 'from-purple-500/15 to-purple-600/5',
    size: 'w-[500px] h-[500px]',
    position: 'bottom-[-150px] right-[-150px]',
    delay: 2,
  },
  {
    id: 3,
    color: 'from-blue-500/10 to-blue-600/5',
    size: 'w-[400px] h-[400px]',
    position: 'top-[30%] right-[-100px]',
    delay: 4,
  },
];

export const GradientOrbs = memo(function GradientOrbs() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {orbs.map((orb) => (
        <motion.div
          key={orb.id}
          className={`absolute ${orb.size} ${orb.position} rounded-full bg-gradient-radial ${orb.color} blur-3xl`}
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 8,
            delay: orb.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
});
