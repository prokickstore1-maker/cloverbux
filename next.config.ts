import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "6mb",
    },
  },
  images: {
    // Tanpa next/image pemakaikan host remote — biarkan kosong agar tidak
    // bisa dipakai untuk fetch sembarang host (SSRF).
    remotePatterns: [],
  },
  async headers() {
    const immutableAssetHeaders = [
      { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
    ];
    const iconAssetHeaders = [
      { key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" },
    ];

    return [
      { source: "/games/:path*", headers: immutableAssetHeaders },
      { source: "/payments/:path*", headers: immutableAssetHeaders },
      { source: "/brand/:path*", headers: immutableAssetHeaders },
      { source: "/favicon.ico", headers: iconAssetHeaders },
      { source: "/favicon-16x16.png", headers: iconAssetHeaders },
      { source: "/favicon-32x32.png", headers: iconAssetHeaders },
      { source: "/apple-touch-icon.png", headers: iconAssetHeaders },
      { source: "/android-chrome-192x192.png", headers: iconAssetHeaders },
      { source: "/android-chrome-512x512.png", headers: iconAssetHeaders },
      { source: "/site.webmanifest", headers: iconAssetHeaders },
    ];
  },
};

export default nextConfig;
