import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  images: {
    remotePatterns: [
      // TRANSITION: keep until the products_local_images migration is
      // applied; product rows still hold Cloudinary URLs until then, and
      // next/image throws on hosts that are not listed here.
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
};

export default nextConfig;
