import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  // Allow the preview gateway host to access dev resources (RSC payloads,
  // HMR websockets, etc.) so client-side navigation works in the preview panel.
  // The gateway sends a different Host header than localhost, which Next.js
  // blocks by default for safety. Localhost variants are allowed below.
  allowedDevOrigins: [
    "localhost",
    "localhost:3000",
    "127.0.0.1",
    "127.0.0.1:3000",
    "preview-chat-4d1cb2e3-3272-4e05-a354-162224210e5d.space-z.ai",
    "*.space-z.ai",
    "space-z.ai",
  ],
};

export default nextConfig;
