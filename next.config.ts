import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Docker image: chỉ gom những file cần để chạy vào .next/standalone
  output: "standalone",
  poweredByHeader: false,
  // Ảnh tải lên ở trang quản lý (đã thu nhỏ trên trình duyệt, thường < 500 KB)
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
};

export default nextConfig;
