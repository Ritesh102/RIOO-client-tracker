import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  // Hide the floating Next.js Dev Tools / nextjs-portal indicator in `next dev`
  devIndicators: false,
};

export default nextConfig;
