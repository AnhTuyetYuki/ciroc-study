import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Docker image: chỉ gom những file cần để chạy vào .next/standalone
  output: "standalone",
  poweredByHeader: false,
};

export default nextConfig;
