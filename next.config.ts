import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The container build sets NEXT_OUTPUT=standalone (see the deploy playbook);
  // local `next build` / `next start` keep the default output.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  poweredByHeader: false,
};

export default nextConfig;
