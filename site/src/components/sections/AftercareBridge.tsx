"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { getRecordsLetter } from "@/lib/dataSource";
import { Exhibit } from "@/components/site/Exhibit";

const MILESTONES = [
  { day: "Day 0", title: "Surgery", note: "Implants placed; discharge summary issued." },
  { day: "Days 1–5", title: "Medication course", note: "Antibiotics and analgesics; rest and ice." },
  { day: "Days 7–10", title: "Suture review", note: "Local review; we confirm it happened." },
  { day: "Day 14", title: "First check-in", note: "A structured call — not a diagnosis." },
  { day: "Day 30", title: "Healing review", note: "Questions triaged to your own provider." },
  { day: "Day 90", title: "GP-ready record pack", note: "English record delivered for your dentist." },
];

const THAI_DOC = `ใบสรุปการรักษา / DISCHARGE SUMMARY
โรงพยาบาลตัวอย่าง กรุงเทพฯ  ·  วันที่ 14 มิถุนายน 2569

หัตถการ: การผ่าตัดฝังรากฟันเทียม 2 ตำแหน่ง
บริเวณฟันกรามบนขวา (ซี่ 16 และ 17)
ปลูกกระดูกร่วมในการผ่าตัดเดียวกัน

วัสดุ: รากฟันเทียม Straumann BLX 4.1 x 10 มม.
เลขที่ล็อต: BLX-24E7-113

ยาที่สั่ง:
- Amoxicillin 500 มก. วันละ 3 ครั้ง นาน 5 วัน
- Ibuprofen 400 มก. เมื่อปวด
- น้ำยาบ้วนปาก Chlorhexidine 0.12%

นัดติดตาม: ตัดไหม 7-10 วัน; ประเมินซ้ำ 3 เดือน

ตัวอย่างเอกสาร — สร้างขึ้นเพื่อการสาธิต`;

function useTypewriter(full: string, run: boolean, reduce: boolean) {
  const [text, setText] = useState("");
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    if (!run) return;
    if (reduce) {
      setText(full);
      return;
    }
    setText("");
    let i = 0;
    timer.current = setInterval(() => {
      i += 5;
      setText(full.slice(0, i));
      if (i >= full.length && timer.current) clearInterval(timer.current);
    }, 16);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [full, run, reduce]);
  const skip = () => {
    if (timer.current) clearInterval(timer.current);
    setText(full);
  };
  return { text, skip };
}

function RecordsBridge() {
  const reduce = useReducedMotion() ?? false;
  const [letter, setLetter] = useState<string | null>(null);
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const { text, skip } = useTypewriter(letter ?? "", started && letter !== null, reduce);

  const translate = async () => {
    if (loading || started) return;
    setLoading(true);
    try {
      const l = await getRecordsLetter();
      setLetter(l);
      setStarted(true);
    } finally {
      setLoading(false);
    }
  };

  const typingDone = letter !== null && (reduce || text.length >= letter.length);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: "1rem", marginBottom: "1.2rem" }}>
        <div>
          <p className="t-eyebrow" style={{ marginBottom: "0.5rem" }}>Records bridge</p>
          <h3 className="t-title" style={{ margin: 0 }}>The record that travels home with you.</h3>
        </div>
        {!started ? (
          <button className="btn btn-primary" onClick={translate} disabled={loading}>
            {loading ? "Reading the record…" : "Translate this record"}
          </button>
        ) : !typingDone ? (
          <button className="btn btn-secondary" onClick={skip}>Skip typing</button>
        ) : null}
      </div>

      <div className="two-up" style={{ alignItems: "stretch" }}>
        {/* Thai source */}
        <div className="paper-card" style={{ padding: "1.3rem" }}>
          <p className="font-mono t-micro" style={{ color: "var(--ink-faint)", marginBottom: "0.8rem" }}>SOURCE · THAI DISCHARGE SUMMARY</p>
          <pre
            style={{
              fontFamily: "var(--font-sans), system-ui, sans-serif",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              fontSize: "0.8125rem",
              lineHeight: 1.7,
              color: "var(--ink-soft)",
              margin: 0,
            }}
          >
            {THAI_DOC}
          </pre>
        </div>

        {/* English letter, types in */}
        <div className="paper-raised" style={{ padding: "1.3rem", minHeight: 260 }}>
          <p className="font-mono t-micro" style={{ color: "var(--jade)", marginBottom: "0.8rem" }}>OUTPUT · GP-READY ENGLISH LETTER</p>
          {!started ? (
            <p className="t-small" style={{ color: "var(--ink-faint)" }}>
              A GP-ready English letter — procedure, materials and lot number, medications with dosages,
              follow-up protocol, and the treating provider&apos;s red-flag list — appears here.
            </p>
          ) : (
            <pre
              aria-live="polite"
              style={{
                fontFamily: "var(--font-mono), monospace",
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
                fontSize: "0.78rem",
                lineHeight: 1.65,
                color: "var(--ink)",
                margin: 0,
              }}
            >
              {text}
              {!typingDone && <span aria-hidden style={{ opacity: 0.6 }}>▍</span>}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}

export function AftercareBridge() {
  const reduce = useReducedMotion();
  return (
    <Exhibit
      id="aftercare"
      letter="G"
      label="Aftercare bridge"
      title="Aftercare that doesn't end at the airport."
      lede="The facilitator's commission was earned at booking. Ours isn't — so the ninety days after surgery are part of the flat fee: structured check-ins, and a record your dentist at home can actually use."
    >
      {/* 90-day timeline — one horizontal graphic (stacks on mobile) */}
      <div className="timeline" role="list" aria-label="90-day aftercare timeline">
        {MILESTONES.map((m, i) => (
          <motion.div
            key={m.day}
            role="listitem"
            className="timeline-node"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={reduce ? { duration: 0 } : { duration: 0.35, delay: i * 0.05 }}
          >
            <div className="timeline-marker" aria-hidden>
              <span className="timeline-dot" style={{ background: i === 0 ? "var(--jade)" : "var(--paper)" }} />
              {i < MILESTONES.length - 1 && <span className="timeline-line" />}
            </div>
            <div style={{ paddingTop: "0.2rem" }}>
              <p className="font-mono t-micro" style={{ color: "var(--jade)", letterSpacing: "0.06em" }}>{m.day}</p>
              <p className="t-body" style={{ color: "var(--ink)", fontWeight: 600, margin: "0.2rem 0 0.2rem" }}>{m.title}</p>
              <p className="t-small" style={{ color: "var(--ink-soft)", margin: 0, maxWidth: "22ch" }}>{m.note}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <p className="disclosure" style={{ marginTop: "1.2rem", marginBottom: "3rem" }}>
        Structured check-ins and record escalation — information and coordination, never diagnosis or triage.
      </p>

      <RecordsBridge />
    </Exhibit>
  );
}
