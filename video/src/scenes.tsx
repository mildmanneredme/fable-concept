import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Easing,
} from "remotion";
import {
  C,
  FR,
  PS,
  PM,
  FilmClip,
  PaperGround,
  PaperCard,
  Eyebrow,
  LedgerRow,
  Stamp,
  CheckRing,
  JadeUnderline,
  fadeUp,
  clamp,
  useCountUp,
  fmtTHB,
} from "./components";

export type SceneData = {
  id: string;
  clip: string | null;
  from: number;
  durationInFrames: number;
  overlapIn: number;
  transition: string;
  vo: { startLocal: number; durationInFrames: number; startFrame: number; file: string };
  beats: Record<string, number>;
};

const CLIP_LEN = 5.041667; // seconds, all source clips
const rateFor = (durFrames: number, fps: number) => CLIP_LEN / (durFrames / fps);

// safe content band
const SAFE_X = 96;

// ============================================================= SCENE 1
export const S1ColdOpen: React.FC<{ scene: SceneData }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nl = scene.beats.numberLand;
  const rows = [
    { d: "Dental implants  ×6", p: "$19,200", at: 8 },
    { d: "Abutments + porcelain crowns  ×6", p: "$14,400", at: 24 },
    { d: "Bone graft + sinus lift", p: "$5,600", at: 40 },
    { d: "Extractions + IV sedation", p: "$2,800", at: 56 },
  ];
  const nlLocal = frame - nl;
  const nlS = spring({ frame: Math.max(0, nlLocal), fps, config: { damping: 14, mass: 0.85, stiffness: 200 } });
  const numScale = interpolate(nlS, [0, 1], [1.17, 1.0]);
  const numY = interpolate(nlS, [0, 1], [-20, 0]);
  const numOpacity = interpolate(nlLocal, [0, 4], [0, 1], clamp);
  const rowsDim = interpolate(frame, [nl - 6, nl + 10], [1, 0.4], clamp);
  const eb = fadeUp(frame, 0, 16);

  return (
    <PaperGround>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div style={{ width: 980 }}>
          <div style={{ ...eb, marginBottom: 22 }}>
            <Eyebrow>Exhibit A — the quote · United States</Eyebrow>
          </div>
          <div style={{ opacity: rowsDim }}>
            {rows.map((r) => (
              <LedgerRow key={r.d} desc={r.d} price={r.p} at={r.at} width={980} />
            ))}
          </div>
          <div
            style={{
              height: 2,
              background: C.ink,
              marginTop: 18,
              transformOrigin: "left center",
              transform: `scaleX(${interpolate(frame, [72, 88], [0, 1], clamp)})`,
            }}
          />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              marginTop: 30,
            }}
          >
            <div style={{ opacity: numOpacity }}>
              <Eyebrow size={17} color={C.inkSoft}>
                Total quoted
              </Eyebrow>
            </div>
            <div
              style={{
                fontFamily: FR,
                fontWeight: 600,
                fontSize: 152,
                color: C.ink,
                lineHeight: 1,
                letterSpacing: "-0.02em",
                transform: `translateY(${numY}px) scale(${numScale})`,
                transformOrigin: "right center",
                opacity: numOpacity,
              }}
            >
              $42,000
            </div>
          </div>
          <div
            style={{
              textAlign: "right",
              marginTop: 16,
              opacity: interpolate(frame, [nl + 10, nl + 26], [0, 1], clamp),
            }}
          >
            <Eyebrow size={14} color={C.inkFaint}>
              full-mouth restoration · before you've compared a thing
            </Eyebrow>
          </div>
        </div>
      </AbsoluteFill>
    </PaperGround>
  );
};

// ============================================================= SCENE 2
export const S2Kitchen: React.FC<{ scene: SceneData }> = ({ scene }) => {
  const { fps } = useVideoConfig();
  return (
    <FilmClip
      clip="loop-1.mp4"
      playbackRate={rateFor(scene.durationInFrames, fps)}
      scaleFrom={1.0}
      scaleTo={1.02}
      driftFrames={scene.durationInFrames}
    />
  );
};

// ---- neutral stat chip (stamped-in ledger fact, not an infographic) ----
const StatChip: React.FC<{ at: number; big: string; sub: string; x: number; y: number }> = ({
  at,
  big,
  sub,
  x,
  y,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const local = frame - at;
  const s = spring({ frame: local, fps, config: { damping: 13, mass: 0.6, stiffness: 210 } });
  const scale = interpolate(s, [0, 1], [1.1, 1.0]);
  const opacity = interpolate(local, [0, 3], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `scale(${scale})`,
        transformOrigin: "left bottom",
        opacity,
        background: C.paper2,
        border: `1px solid ${C.paper3}`,
        borderLeft: `4px solid ${C.ink}`,
        borderRadius: 2,
        padding: "16px 22px",
        boxShadow: "0 8px 24px rgba(15,31,51,0.28)",
      }}
    >
      <div style={{ fontFamily: FR, fontWeight: 600, fontSize: 54, color: C.ink, lineHeight: 1, letterSpacing: "-0.02em" }}>
        {big}
      </div>
      <div style={{ marginTop: 8 }}>
        <Eyebrow size={15} color={C.inkSoft}>
          {sub}
        </Eyebrow>
      </div>
    </div>
  );
};

// ============================================================= SCENE 3
export const S3Bangkok: React.FC<{ scene: SceneData }> = ({ scene }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <FilmClip
        clip="loop-2.mp4"
        playbackRate={rateFor(scene.durationInFrames, fps)}
        scaleFrom={1.0}
        scaleTo={1.04}
        driftFrames={scene.durationInFrames}
      />
      <StatChip at={scene.beats.stat1} big="3,000,000" sub="patients a year" x={SAFE_X} y={560} />
      <StatChip at={scene.beats.stat2} big="1 / 5" sub="the price · world-class care" x={SAFE_X} y={720} />
    </AbsoluteFill>
  );
};

// ---- diagram node ----
const DiagNode: React.FC<{
  at: number;
  x: number;
  label: string;
  sub: string;
  flagged?: boolean;
}> = ({ at, x, label, sub, flagged }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - at;
  const s = spring({ frame: Math.max(0, local), fps, config: { damping: 14, mass: 0.7, stiffness: 190 } });
  const scale = interpolate(s, [0, 1], [0.9, 1.0]);
  const opacity = interpolate(local, [0, 6], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: 470,
        width: 320,
        height: 128,
        transform: `scale(${scale})`,
        opacity,
        background: C.paper2,
        border: `1px solid ${flagged ? C.flag : C.paper3}`,
        borderRadius: 2,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        boxShadow: "0 10px 28px rgba(0,0,0,0.30)",
      }}
    >
      <div style={{ fontFamily: PM, fontWeight: 600, fontSize: 30, letterSpacing: "0.06em", color: flagged ? C.flag : C.ink }}>
        {label}
      </div>
      <div style={{ marginTop: 8 }}>
        <Eyebrow size={13} color={C.inkFaint}>
          {sub}
        </Eyebrow>
      </div>
    </div>
  );
};

// ---- terracotta commission arrow ----
const Arrow: React.FC<{ appearAt: number; thickenAt: number; x1: number; x2: number; y: number; maxW?: number }> = ({
  appearAt,
  thickenAt,
  x1,
  x2,
  y,
  maxW = 16,
}) => {
  const frame = useCurrentFrame();
  const drawP = interpolate(frame, [appearAt, appearAt + 12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const w = interpolate(frame, [thickenAt, thickenAt + 24], [2.5, maxW], { ...clamp, easing: Easing.out(Easing.cubic) });
  const len = x2 - x1;
  const tip = x1 + len * drawP;
  const headLen = interpolate(frame, [thickenAt, thickenAt + 24], [12, 26], clamp);
  const opacity = interpolate(frame, [appearAt, appearAt + 8], [0, 1], clamp);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, opacity }}>
      <line x1={x1} y1={y} x2={tip - (drawP > 0.98 ? headLen * 0.5 : 0)} y2={y} stroke={C.flag} strokeWidth={w} strokeLinecap="round" />
      {drawP > 0.98 && (
        <path d={`M ${tip} ${y} l ${-headLen} ${-headLen * 0.7} l 0 ${headLen * 1.4} z`} fill={C.flag} />
      )}
    </svg>
  );
};

// ============================================================= SCENE 4
export const S4Conflict: React.FC<{ scene: SceneData }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = scene.beats;
  const showDiagram = frame >= b.diagramCut;

  if (!showDiagram) {
    return (
      <FilmClip
        clip="loop-3.mp4"
        playbackRate={rateFor(scene.durationInFrames, fps)}
        scaleFrom={1.0}
        scaleTo={1.03}
        driftFrames={scene.durationInFrames}
      />
    );
  }

  const invLocal = frame - b.inventoryLabel;
  const invS = spring({ frame: Math.max(0, invLocal), fps, config: { damping: 12, mass: 0.5, stiffness: 220 } });

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      {/* faint grid texture */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          opacity: interpolate(frame, [b.diagramCut, b.diagramCut + 16], [0, 1], clamp),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: SAFE_X,
          top: 150,
          opacity: interpolate(frame, [b.diagramCut, b.diagramCut + 14], [0, 1], clamp),
        }}
      >
        <Eyebrow color={C.flag} size={16}>
          The conflict — follow the money
        </Eyebrow>
      </div>

      <Arrow appearAt={b.nodeAdvisor - 4} thickenAt={b.arrowsThicken} x1={540} x2={800} y={534} maxW={18} />
      <Arrow appearAt={b.nodeAdvice - 4} thickenAt={b.arrowsThicken + 4} x1={1120} x2={1380} y={534} maxW={18} />

      <DiagNode at={b.nodeHospital} x={220} label="HOSPITAL" sub="the clinic" />
      <DiagNode at={b.nodeAdvisor} x={800} label="ADVISOR" sub="the facilitator" flagged />
      <DiagNode at={b.nodeAdvice} x={1380} label="“ADVICE”" sub="what you're told" flagged />

      {/* commission stamp on the money arrow */}
      <div style={{ position: "absolute", left: 560, top: 388 }}>
        <Stamp label="7.5–30% commission" at={b.stampPct} rotate={-3} size={26} />
      </div>

      {/* advice = inventory reveal under ADVICE node */}
      <div
        style={{
          position: "absolute",
          left: 1380,
          top: 616,
          width: 320,
          textAlign: "center",
          opacity: interpolate(invLocal, [0, 4], [0, 1], clamp),
          transform: `scale(${interpolate(invS, [0, 1], [1.12, 1])})`,
          transformOrigin: "center top",
        }}
      >
        <span style={{ fontFamily: PM, fontWeight: 600, fontSize: 26, color: C.flag, letterSpacing: "0.04em" }}>
          = inventory
        </span>
      </div>

      <div
        style={{
          position: "absolute",
          left: SAFE_X,
          bottom: 120,
          opacity: interpolate(frame, [b.stampPct + 10, b.stampPct + 28], [0, 1], clamp),
        }}
      >
        <div style={{ fontFamily: FR, fontWeight: 400, fontSize: 40, color: C.paper, letterSpacing: "-0.01em" }}>
          Paid by the clinics they recommend.
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================= SCENE 5 (centerpiece)
export const S5Product: React.FC<{ scene: SceneData }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const b = scene.beats;

  // ledger block slides in, then exits up as delta arrives
  const cardIn = fadeUp(frame, b.cardSlide, 18, 40);
  const ledgerExit = interpolate(frame, [b.deltaStart, b.deltaStart + 22], [0, 1], clamp);
  const ledgerOpacity = cardIn.opacity * (1 - ledgerExit);
  const ledgerY = -40 * ledgerExit;

  // delta
  const deltaIn = fadeUp(frame, b.deltaStart, 18, 28);
  const bigNum = useCountUp(90000, 149500, b.deltaStart, b.deltaLand - b.deltaStart, (n) => fmtTHB(n));

  // comparison grid
  const gridIn = fadeUp(frame, b.grid, 16, 30);

  const rowY0 = 300;
  return (
    <PaperGround>
      {/* header */}
      <div style={{ position: "absolute", left: SAFE_X, top: 84, ...fadeUp(frame, 6, 16) }}>
        <Eyebrow>Patientside · true-cost analysis</Eyebrow>
      </div>

      {/* ===== ledger block ===== */}
      <div
        style={{
          position: "absolute",
          left: SAFE_X,
          top: 150,
          width: 980,
          opacity: ledgerOpacity,
          transform: `translateY(${cardIn.transform ? "" : ""}${ledgerY}px)`,
        }}
      >
        <PaperCard style={{ padding: "26px 30px 12px", opacity: cardIn.opacity, transform: cardIn.transform }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
            <div style={{ fontFamily: FR, fontWeight: 500, fontSize: 30, color: C.ink }}>Sukhumvit 33 Dental Studio</div>
            <Eyebrow size={13} color={C.inkFaint}>
              sample quote · THB
            </Eyebrow>
          </div>
          <div style={{ marginBottom: 10 }}>
            <Eyebrow size={12} color={C.inkFaint}>
              Sample data. Fictional clinic for demonstration.
            </Eyebrow>
          </div>
          <RowWithRing desc="Titanium dental implant  ×2" price="THB 60,000" at={b.rowsExtract} ringAt={b.ringsDraw} width={920} />
          <RowWithRing desc="Porcelain crown  ×2" price="THB 30,000" at={b.rowsExtract + 16} ringAt={b.ringsDraw + 10} width={920} />
          <LedgerRow desc="Consultation" price="—" at={b.rowsExtract + 32} width={920} descColor={C.inkSoft} priceColor={C.inkFaint} padLeft={58} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "16px 18px 6px 58px" }}>
            <span style={{ fontFamily: PM, fontWeight: 600, fontSize: 24, color: C.ink, letterSpacing: "0.04em" }}>QUOTED TOTAL</span>
            <span style={{ fontFamily: PM, fontWeight: 600, fontSize: 28, color: C.ink, fontVariantNumeric: "tabular-nums" }}>
              THB 90,000
            </span>
          </div>
        </PaperCard>
      </div>

      {/* ===== auditor marginalia (right) ===== */}
      <div
        style={{
          position: "absolute",
          right: SAFE_X,
          top: 170,
          width: 640,
          opacity: ledgerOpacity,
          transform: `translateY(${ledgerY}px)`,
        }}
      >
        <div style={{ marginBottom: 20, opacity: interpolate(frame, [b.rowsExtract, b.rowsExtract + 14], [0, 1], clamp) }}>
          <Eyebrow color={C.flag}>Auditor's notes — what the quote doesn't say</Eyebrow>
        </div>
        <MarginItem note="Implant system named in writing?" at={b.stamp1} stamp="Not specified" />
        <MarginItem note="Warranty terms — duration & scope?" at={b.stamp2} stamp="Not specified" />
        <MarginItem note="Bone graft · meds · CBCT imaging?" at={b.stamp3} stamp="Not in quote" />
      </div>

      {/* ===== true-cost delta ===== */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 210,
          display: "flex",
          justifyContent: "center",
          opacity: deltaIn.opacity,
          transform: deltaIn.transform,
        }}
      >
        <PaperCard style={{ padding: "40px 64px", textAlign: "center" }}>
          <Eyebrow size={16} color={C.inkSoft}>
            True cost — what you'll actually pay
          </Eyebrow>
          <div
            style={{
              fontFamily: FR,
              fontWeight: 600,
              fontSize: 132,
              color: C.flag,
              lineHeight: 1.02,
              letterSpacing: "-0.02em",
              marginTop: 10,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {bigNum}
          </div>
          <div style={{ marginTop: 14 }}>
            <span style={{ fontFamily: PM, fontWeight: 400, fontSize: 22, color: C.inkSoft }}>
              quoted <b style={{ color: C.ink }}>THB 90,000</b> &nbsp;·&nbsp; <b style={{ color: C.flag }}>+THB 21,000–59,500</b> not specified
            </span>
          </div>
        </PaperCard>
      </div>

      {/* ===== 3-quote comparison grid ===== */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 96,
          display: "flex",
          justifyContent: "center",
          opacity: gridIn.opacity,
          transform: gridIn.transform,
        }}
      >
        <CompareGrid />
      </div>
    </PaperGround>
  );
};

const RowWithRing: React.FC<{ desc: string; price: string; at: number; ringAt: number; width: number }> = ({
  desc,
  price,
  at,
  ringAt,
  width,
}) => {
  return (
    <div style={{ position: "relative" }}>
      <LedgerRow desc={desc} price={price} at={at} width={width} padLeft={58} />
      <div style={{ position: "absolute", left: 12, top: 12 }}>
        <CheckRing at={ringAt} size={36} />
      </div>
    </div>
  );
};

const MarginItem: React.FC<{ note: string; at: number; stamp: string }> = ({ note, at, stamp }) => {
  const frame = useCurrentFrame();
  const appear = interpolate(frame, [at - 12, at - 2], [0, 1], clamp);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 26, opacity: appear }}>
      <div style={{ fontFamily: PM, fontWeight: 400, fontSize: 22, color: C.inkSoft, width: 360 }}>{note}</div>
      <Stamp label={stamp} at={at} rotate={at % 2 === 0 ? -2.5 : 2} size={22} />
    </div>
  );
};

const CompareGrid: React.FC = () => {
  // The three labeled fictional clinics used across the site (Sukhumvit 33 is the
  // cheap-looking, under-specified quote — highlighted; the other two are the honest
  // and middle quotes). No real clinic names appear here.
  const cols = ["", "Sukhumvit 33 Dental Studio", "Siam Smile Institute", "Chao Phraya International Dental"];
  type Cell = { t: string; c: string };
  const ink: (t: string) => Cell = (t) => ({ t, c: C.ink });
  const jade: (t: string) => Cell = (t) => ({ t, c: C.jade });
  const amber: (t: string) => Cell = (t) => ({ t, c: C.amber });
  const flag: (t: string) => Cell = (t) => ({ t, c: C.flag });
  const rows: { label: string; cells: Cell[] }[] = [
    { label: "Implant brand", cells: [flag("MISSING"), jade("Straumann"), jade("Osstem")] },
    { label: "Warranty", cells: [amber("VAGUE"), jade("5 yr, written"), jade("3 yr, written")] },
    { label: "Bone graft", cells: [flag("MISSING"), jade("included"), flag("MISSING")] },
    { label: "True cost", cells: [ink("THB 111–149k"), ink("THB 138k"), ink("THB 120k")] },
  ];
  const colW = 340;
  const labelW = 210;
  return (
    <div
      style={{
        background: C.paper2,
        border: `1px solid ${C.paper3}`,
        borderRadius: 2,
        boxShadow: "0 1px 2px rgba(15,31,51,0.06), 0 8px 24px rgba(15,31,51,0.10)",
        padding: "10px 18px",
      }}
    >
      {/* fictional-clinic disclosure — matches the ledger card above */}
      <div style={{ padding: "2px 12px 6px" }}>
        <Eyebrow size={12} color={C.inkFaint}>
          Sample data. Fictional clinics.
        </Eyebrow>
      </div>
      {/* header */}
      <div style={{ display: "flex", borderBottom: `1.5px solid ${C.ink}` }}>
        {cols.map((c, i) => (
          <div
            key={i}
            style={{
              width: i === 0 ? labelW : colW,
              padding: "10px 12px",
              fontFamily: PM,
              fontWeight: 600,
              fontSize: 15,
              lineHeight: 1.2,
              letterSpacing: "0.03em",
              textTransform: "uppercase",
              color: i === 1 ? C.flag : C.inkSoft,
            }}
          >
            {c}
          </div>
        ))}
      </div>
      {rows.map((r, ri) => (
        <div key={ri} style={{ display: "flex", borderBottom: ri < rows.length - 1 ? `1px solid ${C.paper3}` : "none" }}>
          <div style={{ width: labelW, padding: "11px 12px", fontFamily: PS, fontWeight: 500, fontSize: 19, color: C.inkSoft }}>
            {r.label}
          </div>
          {r.cells.map((cell, ci) => (
            <div
              key={ci}
              style={{
                width: colW,
                padding: "11px 12px",
                fontFamily: PM,
                fontWeight: cell.c === C.flag ? 600 : 500,
                fontSize: 19,
                color: cell.c,
                background: cell.c === C.flag ? C.flagTint : "transparent",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {cell.t}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

// ============================================================= SCENE 6
export const S6Pledge: React.FC<{ scene: SceneData }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = scene.beats;
  const cardUp = fadeUp(frame, 34, 22, 46);

  return (
    <AbsoluteFill>
      <FilmClip
        clip="loop-4.mp4"
        playbackRate={rateFor(scene.durationInFrames, fps)}
        scaleFrom={1.0}
        scaleTo={1.03}
        driftFrames={scene.durationInFrames}
        dim={0}
        dimAt={30}
        dimTo={0.62}
        dimDur={70}
      />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <PaperCard
          style={{
            padding: "56px 76px",
            textAlign: "center",
            maxWidth: 1180,
            opacity: cardUp.opacity,
            transform: cardUp.transform,
          }}
        >
          <Eyebrow color={C.inkSoft}>The independence pledge</Eyebrow>
          <div style={{ height: 22 }} />
          <div style={{ fontFamily: FR, fontStyle: "italic", fontWeight: 500, fontSize: 88, lineHeight: 1.05, color: C.ink, letterSpacing: "-0.01em" }}>
            Paid by{" "}
            <span style={{ position: "relative", display: "inline-block" }}>
              you
              <div style={{ position: "absolute", left: 0, right: -4, bottom: -14 }}>
                <JadeUnderline at={b.underline} width={132} draw={16} strokeW={6} />
              </div>
            </span>
            .
          </div>
          <div style={{ fontFamily: FR, fontStyle: "italic", fontWeight: 400, fontSize: 88, lineHeight: 1.1, color: C.ink }}>
            Never by clinics.
          </div>
          <div style={{ height: 34 }} />
          <div style={{ width: 120, height: 1, background: C.paper3, margin: "0 auto 14px" }} />
          <span style={{ fontFamily: FR, fontStyle: "italic", fontWeight: 400, fontSize: 26, color: C.inkSoft }}>— Patientside</span>
        </PaperCard>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ============================================================= SCENE 7
export const S7EndCard: React.FC<{ scene: SceneData }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = scene.beats;
  const cardIn = interpolate(frame, [b.cardIn, b.cardIn + 18], [0, 1], clamp);
  const wm = fadeUp(frame, b.wordmark, 20, 18);
  const tag = fadeUp(frame, b.wordmark + 12, 20, 16);
  const url = fadeUp(frame, b.wordmark + 26, 20, 12);

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <FilmClip
        clip="clip-f8.mp4"
        playbackRate={1}
        scaleFrom={1.0}
        scaleTo={1.02}
        driftFrames={scene.durationInFrames}
      />
      <AbsoluteFill style={{ opacity: cardIn }}>
        <PaperGround>
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  fontFamily: PM,
                  fontWeight: 500,
                  fontSize: 64,
                  letterSpacing: "0.36em",
                  color: C.ink,
                  paddingLeft: "0.36em",
                  ...wm,
                }}
              >
                PATIENTSIDE
              </div>
              <div style={{ height: 30 }} />
              <div style={{ fontFamily: FR, fontStyle: "italic", fontWeight: 400, fontSize: 40, color: C.inkSoft, ...tag }}>
                The only advisor on your side of the table.
              </div>
              <div style={{ height: 44 }} />
              <div style={{ ...url }}>
                <Eyebrow size={16} color={C.inkFaint}>
                  patientside.co — built as a concept
                </Eyebrow>
              </div>
            </div>
          </AbsoluteFill>
        </PaperGround>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const SCENE_COMPONENTS: Record<string, React.FC<{ scene: SceneData }>> = {
  s1_coldopen: S1ColdOpen,
  s2_kitchen: S2Kitchen,
  s3_bangkok: S3Bangkok,
  s4_conflict: S4Conflict,
  s5_product: S5Product,
  s6_pledge: S6Pledge,
  s7_endcard: S7EndCard,
};
