"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * Structure-as-information: each section is an Exhibit in the dossier
 * ("EXHIBIT D — TRUE-COST"). Reveals on scroll with a small fade + translate.
 */
export function Exhibit({
  id,
  letter,
  label,
  title,
  lede,
  children,
  headingLevel = 2,
  bleed = false,
}: {
  id?: string;
  letter: string;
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
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={reduce ? { duration: 0 } : { duration: 0.4, ease: "easeOut" }}
        >
          <p className="exhibit-label" style={{ marginBottom: "1.2rem" }}>
            Exhibit {letter} — {label}
          </p>
          {title && (
            <Heading
              id={id ? `${id}-title` : undefined}
              className="t-display-lg"
              style={{ maxWidth: "22ch", marginBottom: lede ? "1rem" : "2rem" }}
            >
              {title}
            </Heading>
          )}
          {lede && (
            <p className="t-lead" style={{ maxWidth: "60ch", marginBottom: "2.4rem" }}>
              {lede}
            </p>
          )}
        </motion.div>
        {children}
      </div>
    </section>
  );
}
