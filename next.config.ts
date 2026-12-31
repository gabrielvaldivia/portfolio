import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import { studioRedirects, studioRewrites } from './src/lib/studioRouting'

const mcpResourceMetadataURL = `${(process.env.NEXT_PUBLIC_SERVER_URL || (process.env.NODE_ENV === 'development' ? 'http://localhost:3000' : 'https://www.gabrielvaldivia.com')).replace(/\/+$/, '')}/.well-known/oauth-protected-resource/api/mcp`

const nextConfig: NextConfig = {
  allowedDevOrigins: ['127.0.0.1'],
  poweredByHeader: false,
  experimental: {
    globalNotFound: true,
    // The saved build cache can return an old globals.css after it changes, so a deploy ships
    // new pages with the previous styles. A full compile takes only seconds.
    turbopackFileSystemCacheForBuild: false,
  },
  async redirects() {
    return [
      // valdivia.works serves its own sections and hands the rest to gabrielvaldivia.com.
      ...studioRedirects(),
      // Keep older About pages working after portrait filenames change.
      ...[
        '/images/about-portrait-light.jpg',
        '/images/about-portrait-dark.jpg',
        '/media/about-portrait-light.jpg',
        '/media/about-portrait-dark.jpg',
      ].map((source) => ({
        source,
        destination: '/images/about-portrait.jpg',
        permanent: true,
      })),
      // Studio used to be called Campground.
      {
        source: '/playground/campground',
        destination: '/playground/studio',
        permanent: true,
      },
      {
        source: '/photo',
        destination: '/photos',
        permanent: true,
      },
      {
        source: '/photo/:path+',
        destination: '/photos/:path+',
        permanent: true,
      },
    ]
  },
  async rewrites() {
    return {
      beforeFiles: studioRewrites(),
      afterFiles: [],
      fallback: [],
    }
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Permissions-Policy', value: 'camera=(), geolocation=(), microphone=(), payment=(), usb=()' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          {
            key: 'Content-Security-Policy',
            // Studio can embed public pages; its local dev server only outside production.
            value: `frame-ancestors 'self' https://studio.valdivia.works https://campground-gv.vercel.app${process.env.NODE_ENV === 'production' ? '' : ' http://localhost:3158'};`,
          },
        ],
      },
      // Studio can embed public pages; keep CMS, API, draft previews, and the admin's content canvas same-origin.
      ...['/admin/:path*', '/api/:path*', '/notes/preview/:path*', '/oauth/:path*', '/block-canvas'].map((source) => ({
        source,
        headers: [
          { key: 'Content-Security-Policy', value: "frame-ancestors 'self';" },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      })),
      {
        // MCP clients discover the OAuth sign-in from this header on a 401.
        source: '/api/mcp',
        headers: [
          {
            key: 'WWW-Authenticate',
            value: `Bearer resource_metadata="${mcpResourceMetadataURL}"`,
          },
        ],
      },
      {
        source: '/notes/preview/:path*',
        headers: [
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
          { key: 'Cache-Control', value: 'private, no-store, max-age=0' },
        ],
      },
    ]
  },
  turbopack: {
    root: process.cwd(),
  },
  images: {
    // Serve media directly from R2. Vercel's image optimizer can return 402s
    // when the optimization allowance is exhausted, which makes otherwise
    // healthy CMS assets appear broken across the site.
    unoptimized: true,
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'pub-0c00865d02c1476494008dbb74525b2a.r2.dev',
      },
      {
        protocol: 'https',
        hostname: 'substackcdn.com',
      },
      {
        protocol: 'https',
        hostname: 'cdn-images-1.medium.com',
      },
    ],
  },
}

export default withPayload(nextConfig)
