import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dev-only: allow the dev server to be opened via 127.0.0.1 as well as
  // localhost. Without this, Next 16 blocks cross-origin dev resources for a
  // 127.0.0.1 origin, so client chunks/HMR fail to load and the page never
  // hydrates (interactivity is dead). No effect on the production build.
  allowedDevOrigins: ["127.0.0.1", "localhost"],
};

export default nextConfig;
