



import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env:
    process.env.AUTH_MODE === "disabled"
      ? { AUTH_MODE: "disabled" }
      : {},
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "://unsplash.com" },
    ],
  },
  //  Move this out of experimental and place it at the root level:
   allowedDevOrigins: ["192.168.18.11", "192.168.18.3", "localhost:3000"]
};

export default nextConfig;
