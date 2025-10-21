/**
 * Optimized Framer Motion components with dynamic imports
 * Reduces initial bundle size by lazy-loading motion only when needed
 */

import dynamic from 'next/dynamic';
import { ComponentProps } from 'react';

// Dynamically import motion components
export const MotionDiv = dynamic(
  () => import('framer-motion').then((mod) => mod.motion.div),
  { ssr: false }
);

export const MotionSpan = dynamic(
  () => import('framer-motion').then((mod) => mod.motion.span),
  { ssr: false }
);

export const MotionButton = dynamic(
  () => import('framer-motion').then((mod) => mod.motion.button),
  { ssr: false }
);

export const MotionA = dynamic(
  () => import('framer-motion').then((mod) => mod.motion.a),
  { ssr: false }
);

export const MotionP = dynamic(
  () => import('framer-motion').then((mod) => mod.motion.p),
  { ssr: false }
);

export const MotionSection = dynamic(
  () => import('framer-motion').then((mod) => mod.motion.section),
  { ssr: false }
);

export const MotionH2 = dynamic(
  () => import('framer-motion').then((mod) => mod.motion.h2),
  { ssr: false }
);

export const MotionForm = dynamic(
  () => import('framer-motion').then((mod) => mod.motion.form),
  { ssr: false }
);

// Export AnimatePresence separately (less commonly used)
export { AnimatePresence } from 'framer-motion';

// Type exports for convenience
export type MotionProps = ComponentProps<typeof MotionDiv>;
