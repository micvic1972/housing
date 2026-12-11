import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env:
    process.env.AUTH_MODE === "disabled"
      ? { AUTH_MODE: "disabled" }
      : {},
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      {
        protocol: "https",
        hostname: "**.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  //  Move this out of experimental and place it at the root level:
  allowedDevOrigins: ["192.168.18.3", "10.133.185.69", "localhost:3001"],
};

export default nextConfig;
