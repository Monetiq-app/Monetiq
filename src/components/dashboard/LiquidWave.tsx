
'use client';

import { motion, useReducedMotion } from 'motion/react';

type LiquidWaveProps = {
  percentage: number | null;
  variant: 'expense' | 'remaining';
  overspent?: boolean;
};

export function LiquidWave({
  percentage,
  variant,
  overspent = false,
}: LiquidWaveProps) {
  const reduceMotion = useReducedMotion();

  const level =
    percentage !== null && Number.isFinite(percentage)
      ? Math.min(100, Math.max(0, percentage))
      : 0;

  const front = overspent ? '#DC2334' : variant === 'expense' ? '#C5A572' : '#73977B';
  const back = overspent ? '#D98A85' : front;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <motion.div
        initial={false}
        animate={{
          top: `${100 - level}%`,
          opacity: level === 0 ? 0 : 1,
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.9,
          ease: [0.2, 0.6, 0.25, 1],
        }}
        className="absolute inset-x-0 bottom-0"
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundColor: front,
            opacity: 0.25,
          }}
        />

        <svg
          viewBox="0 0 1200 60"
          preserveAspectRatio="none"
          className="monetiq-wave-back absolute -top-8 left-0 h-8 w-[200%]"
        >
          <path
            d="M0 30 Q150 0 300 30 T600 30 T900 30 T1200 30 V60 H0 Z"
            fill={back}
            opacity="0.22"
          />
        </svg>

        <svg
          viewBox="0 0 1200 60"
          preserveAspectRatio="none"
          className="monetiq-wave-front absolute -top-8 left-0 h-8 w-[200%]"
        >
          <path
            d="M0 30 Q150 60 300 30 T600 30 T900 30 T1200 30 V60 H0 Z"
            fill={front}
            opacity="0.3"
          />
        </svg>
      </motion.div>
    </div>
  );
}