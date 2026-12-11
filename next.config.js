/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // English at /, Turkish at /tr. Detection is done client-side (see lib/i18n.js)
  // so that no locale cookie is needed.
  i18n: {
    locales: ['en', 'tr'],
    defaultLocale: 'en',
    localeDetection: false,
  },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [
          {
            type: 'query',
            key: 'endsWithSlash',
          },
        ],
        destination: '/:path*/',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [
          {
            type: 'query',
            key: 'noSlash',
          },
        ],
        destination: '/:path*',
        permanent: true,
      },
    ]
  },
}

module.exports = nextConfig
