import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Content is read from ./content at build time; make sure it ships with server output.
  outputFileTracingIncludes: { "/**": ["./content/**/*"] },
};

export default nextConfig;
