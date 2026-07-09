"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { QuoteAnalysis, QuoteComparison } from "@/lib/types";
import {
  analyzeSample,
  analyzeFile,
  compareQuotes,
  type SampleId,
} from "@/lib/dataSource";
import { thb } from "@/lib/format";
import { LineItemsLedger } from "@/components/ledger/LineItemsLedger";
import { ChecklistLedger } from "@/components/ledger/ChecklistLedger";
import { TrueCostDelta } from "@/components/ledger/TrueCostDelta";
import { ComparisonTable } from "@/components/ledger/ComparisonTable";

interface Slot {
  id: string;
  analysis: QuoteAnalysis;
  revealed: boolean;
}

const SAMPLES: { id: SampleId; label: string; hint: string }[] = [
  { id: "s1", label: "Siam Smile Institute", hint: "The itemized one" },
  { id: "s2", label: "Sukhumvit 33 Dental Studio", hint: "Looks cheapest" },
  { id: "s3", label: "Chao Phraya International", hint: "The middle case" },
];

const ROW_MS = 170;
const CHECK_MS = 230;

export function Analyzer() {
  const reduce = useReducedMotion() ?? false;
  const [slots, setSlots] = useState<Slot[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [busyLabel, setBusyLabel] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const uploadCount = useRef(0);

  // staged reveal counters for the active slot
  const [lineRows, setLineRows] = useState(0);
  const [checkCount, setCheckCount] = useState(0);
  const [showDelta, setShowDelta] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // comparison
  const [comparison, setComparison] = useState<QuoteComparison | null>(null);
  const [comparing, setComparing] = useState(false);

  const active = useMemo(() => slots.find((s) => s.id === activeId) ?? null, [slots, activeId]);
  const analyzedSampleIds = useMemo(
    () => new Set(slots.map((s) => s.id).filter((id): id is SampleId => /^s[123]$/.test(id))),
    [slots]
  );

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const markRevealed = (id: string) => {
    setSlots((prev) => prev.map((s) => (s.id === id ? { ...s, revealed: true } : s)));
  };

  // Drive the staged reveal whenever the active slot changes to an unrevealed one.
  useEffect(() => {
    clearTimers();
    if (!active) return;
    const items = active.analysis.lineItems.length;
    const checks = active.analysis.checklist.length;

    if (active.revealed || reduce) {
      setLineRows(items);
      setCheckCount(checks);
      setShowDelta(true);
      setRevealing(false);
      if (!active.revealed) markRevealed(active.id);
      return;
    }

    setLineRows(0);
    setCheckCount(0);
    setShowDelta(false);
    setRevealing(true);

    let t = 250;
    for (let i = 1; i <= items; i++) {
      const n = i;
      timers.current.push(setTimeout(() => setLineRows(n), t));
      t += ROW_MS;
    }
    t += 350;
    for (let i = 1; i <= checks; i++) {
      const n = i;
      timers.current.push(setTimeout(() => setCheckCount(n), t));
      t += CHECK_MS;
    }
    t += 300;
    timers.current.push(setTimeout(() => setShowDelta(true), t));
    t += 250;
    timers.current.push(
      setTimeout(() => {
        setRevealing(false);
        markRevealed(active.id);
      }, t)
    );

    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  useEffect(() => clearTimers, []);

  const skip = () => {
    clearTimers();
    if (!active) return;
    setLineRows(active.analysis.lineItems.length);
    setCheckCount(active.analysis.checklist.length);
    setShowDelta(true);
    setRevealing(false);
    markRevealed(active.id);
  };

  const runSample = async (id: SampleId) => {
    if (busyLabel || analyzedSampleIds.has(id)) return;
    setError(null);
    const meta = SAMPLES.find((s) => s.id === id)!;
    setBusyLabel(meta.label);
    try {
      const analysis = await analyzeSample(id);
      setSlots((prev) => [...prev, { id, analysis, revealed: false }]);
      setActiveId(id);
      setComparison(null); // a prior comparison no longer includes this quote
    } catch {
      setError("That quote couldn't be read. Try another sample, or a PDF or photo of the printed page.");
    } finally {
      setBusyLabel(null);
    }
  };

  const runFile = async (file: File) => {
    if (busyLabel) return;
    setError(null);
    // Client-side pre-check so a too-large file fails fast with the right message.
    if (file.size > 10 * 1024 * 1024) {
      setError("File too large (max 10MB). Try a smaller PDF or a photo of the printed page.");
      return;
    }
    setBusyLabel(file.name);
    try {
      const analysis = await analyzeFile(file);
      const id = `upload-${++uploadCount.current}`;
      setSlots((prev) => [...prev, { id, analysis, revealed: false }]);
      setActiveId(id);
      setComparison(null); // a prior comparison no longer includes this quote
    } catch (err) {
      // Surface the server's specific reason (413 too-large, 422 not-a-quote) when present.
      setError(
        err instanceof Error && err.message
          ? err.message
          : "This file isn't readable as a quote. Try a PDF or a photo of the printed page.",
      );
    } finally {
      setBusyLabel(null);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) runFile(file);
  };

  const runCompare = async () => {
    if (slots.length < 2 || comparing) return;
    setError(null);
    setComparing(true);
    try {
      // The compare API accepts 2–3 analyses; defensively cap to the first three.
      const toCompare = slots.slice(0, 3).map((s) => s.analysis);
      setComparison(await compareQuotes(toCompare));
    } catch {
      setError("The comparison is temporarily unavailable. Please try again.");
    } finally {
      setComparing(false);
    }
  };

  // Cap analyses at 3 (the API's contract): once three quotes are analyzed, stop
  // offering more sample chips so a 4-quote state — which the API rejects — is unreachable.
  const remaining = slots.length >= 3 ? [] : SAMPLES.filter((s) => !analyzedSampleIds.has(s.id));
  const compareCount = Math.min(slots.length, 3);
  const started = slots.length > 0 || busyLabel !== null;

  return (
    <div id="analyzer">
      {/* Intake tray — slides up 12px on load per the hero sequence */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduce ? { duration: 0 } : { duration: 0.5, delay: 0.35, ease: "easeOut" }}
      >
        {!started && (
          <DropZone
            dragOver={dragOver}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            onFile={runFile}
          />
        )}

        {/* Sample chips as paper tabs */}
        <div style={{ marginTop: started ? 0 : "1.4rem" }}>
          {!started && (
            <p className="t-eyebrow" style={{ marginBottom: "0.8rem" }}>
              Or open a sample quote
            </p>
          )}
          {remaining.length > 0 && (
            <div role="group" aria-label="Sample quotes" style={{ display: "flex", flexWrap: "wrap", gap: "0.7rem" }}>
              {started && (
                <span className="t-small" style={{ alignSelf: "center", color: "var(--ink-soft)" }}>
                  {slots.length === 1 ? "Add a second quote to compare:" : "Add another:"}
                </span>
              )}
              {remaining.map((s, i) => (
                <SampleChip
                  key={s.id}
                  label={s.label}
                  hint={s.hint}
                  pulse={!started && i === 0 && !reduce}
                  disabled={busyLabel !== null}
                  onClick={() => runSample(s.id)}
                />
              ))}
            </div>
          )}
        </div>
      </motion.div>

      {error && (
        <p className="t-small" style={{ marginTop: "1rem", color: "var(--flag)" }} role="alert">
          {error}
        </p>
      )}

      {/* Analyzing skeleton — shown for every quote, including the 2nd and 3rd */}
      {busyLabel && (
        <p className="font-mono t-small" style={{ marginTop: "1.6rem", color: "var(--ink-soft)" }}>
          Reading {busyLabel}… extracting line items and auditing for exclusions.
        </p>
      )}

      {/* Results */}
      {slots.length > 0 && (
        <div style={{ marginTop: "2rem" }}>
          {/* Tabs across analyzed quotes */}
          {slots.length > 1 && (
            <div role="tablist" aria-label="Analyzed quotes" style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "1.4rem" }}>
              {slots.map((s) => (
                <button
                  key={s.id}
                  role="tab"
                  aria-selected={s.id === activeId}
                  className="font-mono"
                  onClick={() => setActiveId(s.id)}
                  style={{
                    padding: "0.5rem 0.9rem",
                    fontSize: "0.8125rem",
                    borderRadius: "2px",
                    border: "1px solid var(--hairline)",
                    borderBottom: s.id === activeId ? "2px solid var(--jade)" : "1px solid var(--hairline)",
                    background: s.id === activeId ? "var(--paper-2)" : "transparent",
                    color: "var(--ink)",
                    cursor: "pointer",
                  }}
                >
                  {s.analysis.sourceLabel}
                </button>
              ))}
            </div>
          )}

          {active && (
            <AnalysisView
              analysis={active.analysis}
              lineRows={lineRows}
              checkCount={checkCount}
              showDelta={showDelta}
              revealing={revealing}
              onSkip={skip}
            />
          )}

          {/* Compare action */}
          <div
            style={{
              marginTop: "2rem",
              display: "flex",
              alignItems: "center",
              gap: "1rem",
              flexWrap: "wrap",
              borderTop: "1px solid var(--hairline)",
              paddingTop: "1.6rem",
            }}
          >
            {slots.length < 2 ? (
              <p className="t-small" style={{ color: "var(--ink-soft)", margin: 0 }}>
                One quote is free. Add a second to line them up side by side.
              </p>
            ) : (
              <>
                <button className="btn btn-primary" onClick={runCompare} disabled={comparing}>
                  {comparing ? "Aligning quotes…" : `Compare all ${compareCount}`}
                </button>
                <span className="paper-tag">$99 — included in demo</span>
                <span className="disclosure">Demo mode — no checkout. This is where the paid comparison would begin.</span>
              </>
            )}
          </div>

          <AnimatePresence>
            {comparison && (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={reduce ? { duration: 0 } : { duration: 0.4 }}
                style={{ marginTop: "2rem" }}
              >
                <p className="t-eyebrow" style={{ marginBottom: "1rem" }}>
                  Normalized comparison
                </p>
                <ComparisonTable comparison={comparison} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

// --- Analysis view ---------------------------------------------------------
function AnalysisView({
  analysis,
  lineRows,
  checkCount,
  showDelta,
  revealing,
  onSkip,
}: {
  analysis: QuoteAnalysis;
  lineRows: number;
  checkCount: number;
  showDelta: boolean;
  revealing: boolean;
  onSkip: () => void;
}) {
  const flagged = analysis.checklist.filter((c) => c.status !== "specified").length;
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", flexWrap: "wrap", marginBottom: "1.2rem" }}>
        <div>
          <h3 className="t-title" style={{ margin: 0 }}>{analysis.sourceLabel}</h3>
          <p className="disclosure" style={{ marginTop: "0.3rem" }}>
            {analysis.isSample ? "Sample data. Fictional clinic for demonstration." : "Your uploaded quote."}
            {"  "}Quoted total {thb(analysis.quotedTotalTHB)}.
          </p>
        </div>
        {revealing && (
          <button className="btn btn-secondary" onClick={onSkip} style={{ padding: "0.5rem 0.9rem", fontSize: "0.8125rem" }}>
            Skip animation
          </button>
        )}
      </div>

      <div style={{ display: "grid", gap: "2rem", gridTemplateColumns: "1fr", alignItems: "start" }} className="analysis-grid">
        <div>
          <p className="t-eyebrow" style={{ marginBottom: "0.8rem" }}>Line items extracted</p>
          <LineItemsLedger items={analysis.lineItems} revealRows={lineRows} />
        </div>

        <div>
          <p className="t-eyebrow" style={{ marginBottom: "0.8rem" }}>
            Exclusion audit{checkCount > 0 ? ` · ${flagged} flagged of ${analysis.checklist.length}` : ""}
          </p>
          <ChecklistLedger findings={analysis.checklist} revealCount={checkCount} />
          <p className="disclosure" style={{ marginTop: "1rem" }}>{analysis.confidenceNote}</p>
        </div>
      </div>

      <AnimatePresence>
        {showDelta && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            style={{ marginTop: "2rem", maxWidth: 520 }}
          >
            <TrueCostDelta
              quotedTHB={analysis.trueCost.quotedTHB}
              missingLowTHB={analysis.trueCost.estimatedMissingTHB.lowTHB}
              missingHighTHB={analysis.trueCost.estimatedMissingTHB.highTHB}
              assumptions={analysis.trueCost.estimatedMissingTHB.assumptions}
              run
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Drop zone -------------------------------------------------------------
function DropZone({
  dragOver,
  onDragOver,
  onDragLeave,
  onDrop,
  onFile,
}: {
  dragOver: boolean;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent) => void;
  onFile: (f: File) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      style={{
        border: `1.5px dashed ${dragOver ? "var(--jade)" : "var(--ink-faint)"}`,
        background: dragOver ? "var(--jade-tint)" : "var(--paper-2)",
        borderRadius: "2px",
        padding: "clamp(1.6rem, 4vw, 2.6rem)",
        transition: "background 0.15s ease, border-color 0.15s ease",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap", justifyContent: "space-between" }}>
        <div>
          <p className="t-title" style={{ margin: 0 }}>Drop a quote in the tray</p>
          <p className="t-small" style={{ color: "var(--ink-soft)", marginTop: "0.35rem", maxWidth: "42ch" }}>
            A PDF, or a photo of the printed page. We extract every line item and flag what the quote leaves out.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => inputRef.current?.click()}>
          Browse files
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.png,.jpg,.jpeg,.webp,image/*,application/pdf"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile(f);
            e.currentTarget.value = "";
          }}
        />
      </div>
    </div>
  );
}

// --- Sample chip (paper tab) ----------------------------------------------
function SampleChip({
  label,
  hint,
  onClick,
  disabled,
  pulse,
}: {
  label: string;
  hint: string;
  onClick: () => void;
  disabled?: boolean;
  pulse?: boolean;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      animate={pulse ? { y: [0, -3, 0] } : undefined}
      transition={pulse ? { duration: 0.9, delay: 1.2, times: [0, 0.5, 1] } : undefined}
      style={{
        textAlign: "left",
        padding: "0.7rem 1rem",
        borderRadius: "2px",
        border: "1px solid var(--hairline)",
        borderTop: "2px solid var(--ink-faint)",
        background: "var(--paper-2)",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.6 : 1,
      }}
    >
      <span className="font-mono" style={{ display: "block", fontSize: "0.8125rem", color: "var(--ink)", fontWeight: 500 }}>
        {label}
      </span>
      <span className="font-mono" style={{ display: "block", fontSize: "0.6875rem", color: "var(--ink-faint)", marginTop: "0.15rem" }}>
        {hint}
      </span>
    </motion.button>
  );
}
