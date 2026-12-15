import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tailwind v4 is compiled via the Turbopack loader.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // NOTE: cacheComponents / partialPrefetching are intentionally left OFF.
  // This app is authentication-gated; we rely on standard dynamic rendering
  // (pages that read the session cookie are rendered per-request). This keeps
  // session/auth behaviour predictable and avoids cache-components edge cases
  // for per-user data.
};

export default nextConfig;
