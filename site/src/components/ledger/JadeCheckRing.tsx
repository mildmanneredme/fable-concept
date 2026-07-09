"use client";

import { motion, useReducedMotion } from "framer-motion";

interface JadeCheckRingProps {
  size?: number;
  /** trigger the draw; when false the ring waits. */
  drawn?: boolean;
  delay?: number;
  label?: string;
}

/**
 * A hand-drawn-feel check ring: the circle strokes on (dashoffset draw) and the
 * check follows, the whole mark settling with a slight overshoot rotation so it
 * reads as drawn by a hand, not printed by CSS. Reduced motion → final state.
 */
export function JadeCheckRing({
  size = 26,
  drawn = true,
  delay = 0,
  label = "verified",
}: JadeCheckRingProps) {
  const reduce = useReducedMotion();
  const show = drawn;

  // An imperfect circle: starts near the top, overshoots slightly past the seam.
  const ring =
    "M18.4 4.2 C25 6 27.5 13 25 19 C22.6 24.8 15 27 9.4 24.2 C3.6 21.4 2 14 5.4 8.6 C8 4.4 13.4 3 18.9 4.6";
  const check = "M9.5 14.2 L13 17.8 L20 9.6";

  const strokeTransition = reduce
    ? { duration: 0 }
    : { duration: 0.34, delay, ease: [0.65, 0, 0.35, 1] as const };

  return (
    <span
      role="img"
      aria-label={label}
      style={{ display: "inline-flex", width: size, height: size }}
    >
      <motion.svg
        viewBox="0 0 30 30"
        width={size}
        height={size}
        fill="none"
        initial={reduce ? false : { rotate: -9 }}
        animate={show ? { rotate: 0 } : { rotate: -9 }}
        transition={
          reduce
            ? { duration: 0 }
            : { type: "spring", stiffness: 220, damping: 9, delay: delay + 0.28 }
        }
        style={{ overflow: "visible" }}
      >
        <motion.path
          d={ring}
          stroke="var(--jade)"
          strokeWidth={2.1}
          strokeLinecap="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={show ? { pathLength: 1 } : { pathLength: 0 }}
          transition={strokeTransition}
        />
        <motion.path
          d={check}
          stroke="var(--jade)"
          strokeWidth={2.3}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={show ? { pathLength: 1 } : { pathLength: 0 }}
          transition={
            reduce ? { duration: 0 } : { duration: 0.2, delay: delay + 0.24 }
          }
        />
      </motion.svg>
    </span>
  );
}
