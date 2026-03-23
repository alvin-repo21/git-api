import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /** Standalone output — required for Docker deployment. */
  output: 'standalone',
  /**
   * transpilePackages — compile @payezy/ui from TypeScript source.
   *
   * Without this, Next.js expects a pre-compiled dist/ output.
   * With this, Next.js compiles the package source directly, so changes
   * in packages/ui are reflected in the browser without a separate build.
   */
  transpilePackages: ['@payezy/ui'],

  /**
   * Image domains — add hostnames for external images here.
   * Candidate avatars are stored in S3; company logos may be external.
   */
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.amazonaws.com',
        pathname: '/**',
      },
    ],
  },

  /**
   * Security headers applied to every response.
   * These complement the Helmet headers set on the NestJS side.
   */
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
