import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Development only: hosts (e.g. this machine's LAN IP) allowed to load the dev server's
  // assets, so phones on the same network can join a test game. Comma-separated.
  allowedDevOrigins: process.env.DEV_ALLOWED_HOSTS?.split(',').map((h) => h.trim()),
  // Production: the browser calls this site's own /api/v1, forwarded to the backend over
  // the host's private network. The refresh cookie then belongs to this site (no
  // third-party cookie). Read at build time, so API_INTERNAL_URL must be set for the build.
  async rewrites() {
    const backend = process.env.API_INTERNAL_URL?.replace(/\/+$/, '');
    return backend ? [{ source: '/api/v1/:path*', destination: `${backend}/api/v1/:path*` }] : [];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
