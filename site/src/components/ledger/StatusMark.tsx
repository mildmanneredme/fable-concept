"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ItemStatus } from "@/lib/types";
import { JadeCheckRing } from "./JadeCheckRing";

/**
 * The checklist mark for a finding. Specified → jade check ring (ticked box);
 * vague → amber ring with a wavy dash (queried); missing → hollow terracotta
 * ring (an unticked box the auditor left open).
 */
export function StatusMark({
  status,
  drawn = true,
  delay = 0,
  size = 26,
}: {
  status: ItemStatus;
  drawn?: boolean;
  delay?: number;
  size?: number;
}) {
  const reduce = useReducedMotion();

  if (status === "specified") {
    return <JadeCheckRing size={size} drawn={drawn} delay={delay} label="specified" />;
  }

  const ringDraw = {
    initial: reduce ? false : { pathLength: 0 },
    animate: drawn ? { pathLength: 1 } : { pathLength: 0 },
    transition: reduce ? { duration: 0 } : { duration: 0.34, delay, ease: [0.65, 0, 0.35, 1] as const },
  };

  if (status === "vague") {
    return (
      <span role="img" aria-label="vague" style={{ display: "inline-flex", width: size, height: size }}>
        <svg viewBox="0 0 30 30" width={size} height={size} fill="none">
          <motion.circle cx={15} cy={15} r={11} stroke="var(--amber)" strokeWidth={2} strokeLinecap="round" {...ringDraw} />
          <motion.path
            d="M9.5 15 Q 12 11.5, 15 15 T 20.5 15"
            stroke="var(--amber)"
            strokeWidth={2}
            strokeLinecap="round"
            fill="none"
            initial={reduce ? false : { pathLength: 0 }}
            animate={drawn ? { pathLength: 1 } : { pathLength: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.24, delay: delay + 0.2 }}
          />
        </svg>
      </span>
    );
  }

  // missing — hollow, open ring in terracotta
  return (
    <span role="img" aria-label="missing" style={{ display: "inline-flex", width: size, height: size }}>
      <svg viewBox="0 0 30 30" width={size} height={size} fill="none">
        <motion.circle
          cx={15}
          cy={15}
          r={11}
          stroke="var(--flag)"
          strokeWidth={2}
          strokeDasharray="3 3.4"
          strokeLinecap="round"
          {...ringDraw}
        />
      </svg>
    </span>
  );
}
