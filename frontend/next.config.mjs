
/** @type {import('next').NextConfig} */

const backendUrl = (
  process.env.BACKEND_INTERNAL_URL || 'http://backend:4000'
).replace(/\/$/, '');

const mlUrl = (
  process.env.ML_INTERNAL_URL || 'http://ml-service:8000'
).replace(/\/$/, '');

const nextConfig = {
  images: {
    unoptimized: true,
  },

  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${backendUrl}/api/:path*`,
      },
      {
        source: '/ml/:path*',
        destination: `${mlUrl}/:path*`,
      },
    ];
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
    ];
  },
};

export default nextConfig;
