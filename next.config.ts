import type { NextConfig } from "next";

// Classic request-time rendering: every page reads the live tool registry,
// so nothing here should be prerendered or cached.
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
