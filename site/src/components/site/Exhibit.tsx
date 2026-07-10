"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * Section wrapper: a plain gray eyebrow, a section title, and a lede — the
 * dossier "Exhibit" metaphor is retired. Reveals on scroll with a calm
 * fade + 8px translate.
 */
export function Exhibit({
  id,
  label,
  title,
  lede,
  children,
  headingLevel = 2,
  bleed = false,
}: {
  id?: string;
  /** kept for call-site compatibility; no longer rendered */
  letter?: string;
  label: string;
  title?: React.ReactNode;
  lede?: React.ReactNode;
  children: React.ReactNode;
  headingLevel?: 2 | 3;
  bleed?: boolean;
}) {
  const reduce = useReducedMotion();
  const Heading = (headingLevel === 3 ? "h3" : "h2") as "h2" | "h3";

  return (
    <section id={id} className="section" aria-labelledby={id ? `${id}-title` : undefined}>
      <div className={bleed ? undefined : "container"}>
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={reduce ? { duration: 0 } : { duration: 0.35, ease: "easeOut" }}
        >
          <p className="t-eyebrow" style={{ marginBottom: "0.9rem" }}>
            {label}
          </p>
          {title && (
            <Heading
              id={id ? `${id}-title` : undefined}
              className="t-section"
              style={{ maxWidth: "24ch", marginBottom: lede ? "0.9rem" : "2rem" }}
            >
              {title}
            </Heading>
          )}
          {lede && (
            <p className="t-lead" style={{ maxWidth: "62ch", marginBottom: "2.4rem" }}>
              {lede}
            </p>
          )}
        </motion.div>
        {children}
      </div>
    </section>
  );
}
