import React from "react";
import { Composition } from "remotion";
import { LaunchFilm } from "./LaunchFilm";
import manifest from "./vo-manifest.json";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="LaunchFilm"
      component={LaunchFilm}
      durationInFrames={manifest.totalFrames}
      fps={manifest.fps}
      width={manifest.width}
      height={manifest.height}
      defaultProps={{ bed: false }}
    />
  );
};
