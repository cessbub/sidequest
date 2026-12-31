import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Stops the dev server from writing an AGENTS.md file.
  agentRules: false,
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
