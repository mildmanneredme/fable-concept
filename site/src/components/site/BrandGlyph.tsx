/**
 * Wordmark glyph — a blue rounded-square holding a simple document/shield mark.
 * Pure CSS/SVG, no external asset. `tone="light"` inverts for the dark footer.
 */
export function BrandGlyph({
  size = 26,
  tone = "accent",
}: {
  size?: number;
  tone?: "accent" | "light";
}) {
  const bg = tone === "light" ? "#ffffff" : "var(--accent)";
  const fg = tone === "light" ? "var(--footer)" : "#ffffff";
  const radius = Math.round(size * 0.28);
  return (
    <span
      aria-hidden="true"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        borderRadius: radius,
        background: bg,
        flex: "0 0 auto",
      }}
    >
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        {/* shield outline = "on your side" protection */}
        <path
          d="M12 2.6 4.6 5.6v6.1c0 4.6 3.1 7.6 7.4 9.3 4.3-1.7 7.4-4.7 7.4-9.3V5.6L12 2.6Z"
          fill={fg}
          fillOpacity="0.18"
        />
        {/* document check inside */}
        <path
          d="M8.4 11.6l2.6 2.6 4.6-5"
          stroke={fg}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
