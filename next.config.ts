import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    'localhost:3000',
    'Vanshs-MacBook-Air-3.local:3000',
    'Vanshs-MacBook-Air-3.local',
    '10.198.78.70:3000',
    '10.198.78.70',
    '0.0.0.0',
  ],
};

export default nextConfig;
