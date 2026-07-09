import React from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Easing,
} from "remotion";
import { C, FR, PS, PM, LB_BAR_H, LB_WIN_H, grainDataUri } from "./theme";

// ---------- small animation helpers ----------
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export function fadeUp(frame: number, at: number, dur = 12, dist = 16) {
  const p = interpolate(frame, [at, at + dur], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  return { opacity: p, transform: `translateY(${(1 - p) * dist}px)` };
}

// ---------- paper ground with grain ----------
export const PaperGround: React.FC<{ color?: string; children?: React.ReactNode }> = ({
  color = C.paper,
  children,
}) => (
  <AbsoluteFill style={{ backgroundColor: color }}>
    <AbsoluteFill
      style={{
        backgroundImage: `url("${grainDataUri}")`,
        backgroundSize: "180px 180px",
        opacity: 0.035,
        mixBlendMode: "multiply",
      }}
    />
    {children}
  </AbsoluteFill>
);

// ---------- letterboxed film clip (2.35:1 ink-navy bars) ----------
export const FilmClip: React.FC<{
  clip: string;
  playbackRate?: number;
  scaleFrom?: number;
  scaleTo?: number;
  driftFrames?: number;
  dim?: number; // 0..1 constant darken (final), animated separately if needed
  dimAt?: number; // frame to start dimming
  dimTo?: number; // target dim
  dimDur?: number;
}> = ({
  clip,
  playbackRate = 1,
  scaleFrom = 1.0,
  scaleTo = 1.03,
  driftFrames = 180,
  dim = 0,
  dimAt,
  dimDur = 30,
  dimTo,
}) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, driftFrames], [scaleFrom, scaleTo], clamp);
  const dimNow =
    dimAt != null && dimTo != null
      ? interpolate(frame, [dimAt, dimAt + dimDur], [dim, dimTo], clamp)
      : dim;
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <div
        style={{
          position: "absolute",
          top: LB_BAR_H,
          left: 0,
          width: 1920,
          height: LB_WIN_H,
          overflow: "hidden",
        }}
      >
        <div style={{ width: "100%", height: "100%", transform: `scale(${scale})` }}>
          <OffthreadVideo
            src={staticFile(`clips/${clip}`)}
            playbackRate={playbackRate}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
        {/* subtle top/bottom vignette for editorial depth */}
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(15,31,51,0.28) 0%, rgba(15,31,51,0) 22%, rgba(15,31,51,0) 78%, rgba(15,31,51,0.30) 100%)",
          }}
        />
        {dimNow > 0 && (
          <AbsoluteFill style={{ backgroundColor: C.ink, opacity: dimNow }} />
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---------- eyebrow (Plex Mono, tracked, uppercase) ----------
export const Eyebrow: React.FC<{
  children: React.ReactNode;
  color?: string;
  size?: number;
  style?: React.CSSProperties;
}> = ({ children, color = C.inkFaint, size = 15, style }) => (
  <div
    style={{
      fontFamily: PM,
      fontWeight: 500,
      fontSize: size,
      letterSpacing: "0.14em",
      textTransform: "uppercase",
      color,
      ...style,
    }}
  >
    {children}
  </div>
);

// ---------- ledger row ----------
export const LedgerRow: React.FC<{
  desc: string;
  price?: string;
  at: number;
  reveal?: number;
  width?: number;
  tint?: string; // row wash
  descColor?: string;
  priceColor?: string;
  strike?: boolean;
  padLeft?: number;
}> = ({
  desc,
  price,
  at,
  reveal = 12,
  width = 900,
  tint,
  descColor = C.ink,
  priceColor = C.ink,
  strike = false,
  padLeft = 18,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + reveal], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const clipW = interpolate(frame, [at, at + reveal], [0.6, 1], clamp);
  return (
    <div
      style={{
        width,
        opacity: p,
        transform: `translateY(${(1 - p) * 8}px)`,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "baseline",
        padding: `14px 18px 14px ${padLeft}px`,
        borderBottom: `1px solid ${C.paper3}`,
        background: tint ?? "transparent",
        boxSizing: "border-box",
      }}
    >
      <span
        style={{
          fontFamily: PM,
          fontWeight: 400,
          fontSize: 26,
          color: descColor,
          letterSpacing: "-0.01em",
          clipPath: `inset(0 ${(1 - clipW) * 100}% 0 0)`,
          whiteSpace: "nowrap",
          textDecoration: strike ? "line-through" : "none",
          textDecorationColor: C.flag,
        }}
      >
        {desc}
      </span>
      {price != null && (
        <span
          style={{
            fontFamily: PM,
            fontWeight: 500,
            fontSize: 26,
            color: priceColor,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {price}
        </span>
      )}
    </div>
  );
};

// ---------- terracotta rubber stamp ----------
export const Stamp: React.FC<{
  label: string;
  at: number;
  rotate?: number;
  size?: number;
  color?: string;
}> = ({ label, at, rotate = -2, size = 30, color = C.flag }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const local = frame - at;
  // percussive slam: from slightly large -> settle
  const s = spring({ frame: local, fps, config: { damping: 12, mass: 0.5, stiffness: 220 } });
  const scale = interpolate(s, [0, 1], [1.14, 1.0]);
  const opacity = interpolate(local, [0, 2], [0, 1], clamp);
  return (
    <div
      style={{
        display: "inline-block",
        transform: `rotate(${rotate}deg) scale(${scale})`,
        opacity: opacity * 0.94,
        border: `3px solid ${color}`,
        color,
        fontFamily: PM,
        fontWeight: 600,
        fontSize: size,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        padding: "8px 16px",
        borderRadius: 2,
        background: "rgba(194,74,49,0.06)",
        boxShadow: "0 1px 0 rgba(194,74,49,0.15)",
      }}
    >
      {label}
    </div>
  );
};

// ---------- jade check-ring (hand-drawn SVG stroke draw + overshoot) ----------
export const CheckRing: React.FC<{
  at: number;
  size?: number;
  stroke?: number;
  color?: string;
}> = ({ at, size = 46, stroke = 3.5, color = C.jade }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const local = frame - at;
  const r = size / 2 - stroke;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;
  const drawLen = circ * 0.92; // slightly open loop
  const draw = interpolate(local, [0, 9], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const offset = drawLen * (1 - draw);
  const rot = spring({ frame: local, fps, config: { damping: 9, mass: 0.6, stiffness: 160 } });
  const rotation = interpolate(rot, [0, 1], [-14, 0]);
  // check mark
  const checkP = interpolate(local, [6, 13], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const checkLen = 26;
  return (
    <svg width={size} height={size} style={{ transform: `rotate(${rotation}deg)`, overflow: "visible" }}>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={`${drawLen} ${circ}`}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${cx} ${cy})`}
      />
      <path
        d={`M ${cx - 9} ${cy + 1} l 6 7 l 11 -14`}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={checkLen}
        strokeDashoffset={checkLen * (1 - checkP)}
      />
    </svg>
  );
};

// ---------- hand-drawn jade underline (SVG path draw) ----------
export const JadeUnderline: React.FC<{
  at: number;
  width: number;
  draw?: number;
  color?: string;
  strokeW?: number;
}> = ({ at, width, draw = 14, color = C.jade, strokeW = 5 }) => {
  const frame = useCurrentFrame();
  const local = frame - at;
  const p = interpolate(local, [0, draw], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const h = 16;
  // gentle hand wobble
  const d = `M 2 ${h - 5} C ${width * 0.28} ${h - 12}, ${width * 0.55} ${h - 1}, ${width * 0.72} ${h - 7} S ${width - 6} ${h - 9}, ${width - 2} ${h - 5}`;
  const len = width * 1.25;
  return (
    <svg width={width} height={h} style={{ display: "block", overflow: "visible" }}>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={strokeW}
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - p)}
      />
    </svg>
  );
};

// ---------- raised paper card ----------
export const PaperCard: React.FC<{
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ style, children }) => (
  <div
    style={{
      background: C.paper2,
      border: `1px solid ${C.paper3}`,
      borderRadius: 2,
      boxShadow:
        "0 1px 2px rgba(15,31,51,0.06), 0 8px 24px rgba(15,31,51,0.10)",
      ...style,
    }}
  >
    {children}
  </div>
);

// ---------- number count-up (returns a formatted string node) ----------
export function useCountUp(
  from: number,
  to: number,
  at: number,
  dur: number,
  fmt: (n: number) => string
): string {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + dur], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  return fmt(Math.round(from + (to - from) * p));
}

export const fmtUSD = (n: number) => "$" + n.toLocaleString("en-US");
export const fmtTHB = (n: number) => "THB " + n.toLocaleString("en-US");

export { FR, PS, PM, C };
