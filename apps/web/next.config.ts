import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@the-law/domain"],
  turbopack: { root: path.resolve(process.cwd(), "../..") },
};

export default nextConfig;
