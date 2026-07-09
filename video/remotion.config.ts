import { Config } from "@remotion/cli/config";

// Launch-film render config. PNG frames keep the fine IBM Plex Mono / Fraunces
// type crisp (no JPEG ringing on hairlines and small caps).
Config.setVideoImageFormat("png");
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer("angle");
