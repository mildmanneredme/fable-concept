import React from "react";
import { AbsoluteFill, Sequence, Audio, staticFile, useCurrentFrame, interpolate } from "remotion";
import "./fonts";
import manifest from "./vo-manifest.json";
import { SCENE_COMPONENTS, SceneData } from "./scenes";
import { C } from "./theme";
import { clamp } from "./components";

const scenes = manifest.scenes as unknown as SceneData[];

const SceneFade: React.FC<{ overlapIn: number; children: React.ReactNode }> = ({ overlapIn, children }) => {
  const frame = useCurrentFrame();
  const opacity = overlapIn > 0 ? interpolate(frame, [0, overlapIn], [0, 1], clamp) : 1;
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

const EndFade: React.FC = () => {
  const frame = useCurrentFrame();
  const total = manifest.totalFrames;
  const opacity = interpolate(frame, [total - 16, total], [0, 1], clamp);
  return <AbsoluteFill style={{ backgroundColor: C.black, opacity, pointerEvents: "none" }} />;
};

export type LaunchFilmProps = { bed: boolean };

export const LaunchFilm: React.FC<LaunchFilmProps> = ({ bed }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: C.black }}>
      {/* ===== visual scenes (crossfade via incoming fade-in) ===== */}
      {scenes.map((s) => {
        const Comp = SCENE_COMPONENTS[s.id];
        return (
          <Sequence key={s.id} from={s.from} durationInFrames={s.durationInFrames} name={s.id} layout="none">
            <SceneFade overlapIn={s.overlapIn}>
              <Comp scene={s} />
            </SceneFade>
          </Sequence>
        );
      })}

      {/* ===== voiceover layer (absolute placement per manifest) ===== */}
      {scenes.map((s) => (
        <Sequence
          key={`vo-${s.id}`}
          from={s.vo.startFrame}
          durationInFrames={s.vo.durationInFrames}
          name={`vo-${s.vo.file}`}
          layout="none"
        >
          <Audio src={staticFile(`audio/${s.vo.file}`)} />
        </Sequence>
      ))}

      {/* ===== optional pre-ducked ambient bed ===== */}
      {bed && (
        <Sequence from={0} durationInFrames={manifest.totalFrames} name="ambient-bed" layout="none">
          <Audio src={staticFile("audio/bed.mp3")} volume={1} />
        </Sequence>
      )}

      <EndFade />
    </AbsoluteFill>
  );
};
