import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'nile-object-storage.ams3.digitaloceanspaces.com',
      },
      {
        protocol: 'https',
        hostname: 'cdn.nile.ng',
      },
    ],
  },
};

export default nextConfig;
