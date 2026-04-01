import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_GROQ_KEY: process.env.NEXT_PUBLIC_GROQ_KEY,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
