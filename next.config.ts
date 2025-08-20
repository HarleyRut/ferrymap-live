import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['protobufjs'],
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  
  images: {
    domains: [],
    unoptimized: true
  },
  
  env: {
    NEXT_PUBLIC_MAP_CENTER_LAT: '-27.4705',
    NEXT_PUBLIC_MAP_CENTER_LNG: '153.0260',
    NEXT_PUBLIC_MAP_ZOOM: '12'
  },
  
  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      net: false,
      tls: false
    };
    return config;
  }
};

export default nextConfig;
