import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@citywatch/shared-types"],
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: process.env.API_URL
          ? `${process.env.API_URL}/api/v1/:path*`
          : "http://127.0.0.1:8000/api/v1/:path*",
      },
    ];
  },
};

export default nextConfig;
