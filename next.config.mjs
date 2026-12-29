/** @type {import('next').NextConfig} */

const nextConfig = {
  reactStrictMode: true,
  compress: true,
  poweredByHeader: false,

  async rewrites() {
    const firebaseAuthOrigin = `https://${process.env.FIREBASE_PROJECT_ID}.firebaseapp.com`;
    return [
      {
        source: "/__/auth/:path*",
        destination: `${firebaseAuthOrigin}/__/auth/:path*`,
      },
      {
        source: "/__/firebase/init.json",
        destination: `${firebaseAuthOrigin}/__/firebase/init.json`,
      },
    ];
  },

  compiler: {
    removeConsole: {
      exclude: ["error", "info"],
    },
  },

  experimental: {
    inlineCss: true,
    agentUpgrade: false,
    optimizePackageImports: [
      "firebase",
      "firebase-admin",
      "@tanstack/react-virtual",
      "@vis.gl/react-google-maps",
    ],
  },

  images: {
    minimumCacheTTL: 31536000,
    deviceSizes: [308, 640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384, 512],
    qualities: [70, 75],
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

export default nextConfig;
