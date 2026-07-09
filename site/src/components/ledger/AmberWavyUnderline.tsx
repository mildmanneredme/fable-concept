"use client";

import { motion, useReducedMotion } from "framer-motion";

interface AmberWavyUnderlineProps {
  children: React.ReactNode;
  /** trigger the draw-on */
  drawn?: boolean;
  delay?: number;
}

/**
 * A vague item gets a wavy, hand-drawn amber underline that draws on (SVG path
 * length). Wraps inline text; the wave spans the text width via a non-uniform
 * viewBox. Reduced motion → drawn instantly.
 */
export function AmberWavyUnderline({
  children,
  drawn = true,
  delay = 0,
}: AmberWavyUnderlineProps) {
  const reduce = useReducedMotion();
  // A gentle wave across a 100×10 box; stretched to the text width.
  const wave =
    "M0 6 Q 6 1.5, 12 6 T 24 6 T 36 6 T 48 6 T 60 6 T 72 6 T 84 6 T 96 6 T 108 6";

  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      {children}
      <svg
        aria-hidden="true"
        viewBox="0 0 108 10"
        preserveAspectRatio="none"
        style={{
          position: "absolute",
          left: 0,
          bottom: "-0.32em",
          width: "100%",
          height: "0.42em",
          overflow: "visible",
        }}
      >
        <motion.path
          d={wave}
          fill="none"
          stroke="var(--amber)"
          strokeWidth={2}
          strokeLinecap="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={drawn ? { pathLength: 1 } : { pathLength: 0 }}
          transition={
            reduce ? { duration: 0 } : { duration: 0.45, delay, ease: "easeInOut" }
          }
        />
      </svg>
    </span>
  );
}
