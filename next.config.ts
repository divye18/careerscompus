import type { NextConfig } from 'next';

/**
 * Domain policy. Production is https://careerscompus.in (non-www, HTTPS). The redirect and (in production) HSTS below are served by
 * Next on any host that reaches it; the HTTP to HTTPS redirect itself is performed by the hosting edge (Vercel does
 * this by default) and must stay enabled in the domain settings.
 *
 * Indexing: only the production deployment may be indexed (SITE_ENV=production or VERCEL_ENV=production). Every other
 * deployment sends X-Robots-Tag noindex and a disallow-all robots.txt, so a preview can never be indexed by mistake.
 *
 * Security headers: every deployment sends the baseline below, and Next's X-Powered-By header is switched off. The
 * content security policy is the "without nonces" policy from the Next.js guide: nonces would force every page to render
 * dynamically, and the static page needs Next's inline scripts and its inline animation styles, so 'unsafe-inline' stays
 * for scripts and styles while everything else is limited to this site. Only `next dev` adds 'unsafe-eval' (React's
 * development tooling needs it), and only production asks browsers to upgrade insecure requests.
 */
const isProduction = process.env.SITE_ENV === 'production' || process.env.VERCEL_ENV === 'production';
const isDev = process.env.NODE_ENV === 'development';

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isProduction ? ['upgrade-insecure-requests'] : []),
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.careerscompus.in' }],
        destination: 'https://careerscompus.in/:path*',
        permanent: true,
      },
    ];
  },
  async headers() {
    // HSTS only on production: it commits browsers to HTTPS for the whole domain, which a preview host must not do.
    const environmentHeaders = isProduction
      ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' }]
      : [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }];
    return [{ source: '/:path*', headers: [...securityHeaders, ...environmentHeaders] }];
  },
};

export default nextConfig;
