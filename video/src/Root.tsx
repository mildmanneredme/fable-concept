import React from "react";
import { Composition } from "remotion";
import { Placeholder } from "./Placeholder";

// Empty placeholder composition. Branding / real compositions come later.
export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Placeholder"
      component={Placeholder}
      durationInFrames={150}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{}}
    />
  );
};
