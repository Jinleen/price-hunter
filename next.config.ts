import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { hostname: '**.taobaocdn.com' },
      { hostname: '**.alicdn.com' },
      { hostname: '**.jd.com' },
      { hostname: '**.360buyimg.com' },
      { hostname: '**.amazon.com' },
      { hostname: '**.ssl-images-amazon.com' },
    ],
  },
};

export default nextConfig;
