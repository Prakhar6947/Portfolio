import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: process.env.NEXT_STANDALONE === "true" ? "standalone" : undefined,
  reactStrictMode: true,
  allowedDevOrigins: ["10.167.155.222", "localhost", "127.0.0.1"],
};

export default nextConfig;
