import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // a stray package-lock.json higher up the tree confuses root inference
  outputFileTracingRoot: path.join(__dirname),
};

export default nextConfig;
