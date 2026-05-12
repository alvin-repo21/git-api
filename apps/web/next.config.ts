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
   * Keep `isomorphic-dompurify` (and its transitive `jsdom`) out of the Next
   * server bundler — PE-263 uses it in a server component to sanitize public
   * job description HTML. Without this, jsdom's relative require for
   * `browser/default-stylesheet.css` resolves to the wrong place and the
   * detail page 500s. Same fix applies to any future server-side jsdom
   * consumer.
   */
  serverExternalPackages: ['isomorphic-dompurify', 'jsdom'],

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
  async rewrites() {
    // Proxy API calls to dev backend — avoids CORS when running locally
    if (process.env.NODE_ENV === 'development') {
      return [
        {
          source: '/api/v1/auth/:path*',
          destination: 'https://dev-auth-api.payezypro.co.uk/api/v1/auth/:path*',
        },
        {
          source: '/api/v1/:path*',
          destination: 'https://dev-recruit-api.payezypro.co.uk/api/v1/:path*',
        },
      ];
    }
    return [];
  },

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
