import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";

// Intentionally minimal placeholder at 1920x1080 / 30fps.
export const Placeholder: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 30], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0a0a0a",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <span
        style={{
          color: "#ffffff",
          fontSize: 72,
          fontFamily: "sans-serif",
          opacity,
        }}
      >
        placeholder
      </span>
    </AbsoluteFill>
  );
};
