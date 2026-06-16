/**
 * Next.js configuration.
 *
 * Security headers strategy:
 *  - Static, request-independent headers are declared here (defense in depth,
 *    they apply to every route including static assets).
 *  - The Content-Security-Policy is set per-request in `src/middleware.ts`
 *    because it embeds a fresh nonce on every response.
 */

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Never leak the framework version / fingerprint to attackers.
  poweredByHeader: false,
  reactStrictMode: true,

  async headers() {
    const securityHeaders = [
      // Force HTTPS for 2 years, include subdomains, allow preload list.
      {
        key: "Strict-Transport-Security",
        value: "max-age=63072000; includeSubDomains; preload",
      },
      // Block MIME-type sniffing.
      { key: "X-Content-Type-Options", value: "nosniff" },
      // Legacy clickjacking protection (CSP frame-ancestors is the modern one).
      { key: "X-Frame-Options", value: "DENY" },
      // Send only the origin on cross-origin requests; full URL same-origin.
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      // Disable powerful browser features by default (least privilege).
      {
        key: "Permissions-Policy",
        value:
          "accelerometer=(), autoplay=(), camera=(), display-capture=(), encrypted-media=(), fullscreen=(self), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), midi=(), payment=(), usb=()",
      },
      // Cross-origin isolation hardening.
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
      { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
      { key: "X-DNS-Prefetch-Control", value: "off" },
      { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
    ];

    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
