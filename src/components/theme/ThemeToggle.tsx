'use client';

import { Moon, Sun } from 'lucide-react';
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from 'motion/react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        className="h-10 w-10 shrink-0"
        aria-hidden="true"
      />
    );
  }

  const isDark = resolvedTheme === 'dark';

  return (
    <motion.button
      type="button"
      aria-label={
        isDark
          ? 'Switch to light mode'
          : 'Switch to dark mode'
      }
      title={
        isDark
          ? 'Switch to light mode'
          : 'Switch to dark mode'
      }
      onClick={() =>
        setTheme(isDark ? 'light' : 'dark')
      }
      whileHover={
        reduceMotion ? undefined : { scale: 1.03 }
      }
      whileTap={
        reduceMotion ? undefined : { scale: 0.97 }
      }
      className="
        relative flex h-10 w-10 shrink-0
        items-center justify-center
        overflow-hidden rounded-xl
        border border-hairline bg-surface
        text-heading transition-colors
        hover:border-action hover:text-action
      "
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={isDark ? 'dark' : 'light'}
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  rotate: -18,
                  scale: 0.92,
                }
          }
          animate={{
            opacity: 1,
            rotate: 0,
            scale: 1,
          }}
          exit={{
            opacity: 0,
            rotate: reduceMotion ? 0 : 18,
            scale: reduceMotion ? 1 : 0.92,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.18,
          }}
        >
          {isDark ? (
            <Sun size={19} aria-hidden="true" />
          ) : (
            <Moon size={19} aria-hidden="true" />
          )}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}