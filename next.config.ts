import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Content is read from ./content at build time; make sure it ships with server output.
  outputFileTracingIncludes: { "/**": ["./content/**/*"] },
  // lesson URLs used to carry a level
  redirects: async () => [
    {
      source: "/:track(foundations|data-scientist|data-engineer)/:level(level-[0-4])/:module",
      destination: "/:track/:module",
      permanent: true,
    },
  ],
};

export default nextConfig;
