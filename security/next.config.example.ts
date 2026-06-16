/**
 * next.config.ts — Baseline sécurité.
 *
 * Notes :
 * - CSP avec nonce dynamique : voir `src/middleware.ts` (le nonce est généré
 *   par requête et injecté dans le header CSP ainsi que dans les <script>.
 * - Les en-têtes ci-dessous sont les "statiques". Les en-têtes dynamiques
 *   (CSP nonce-based) sont définis dans le middleware.
 */
import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

const staticSecurityHeaders = [
  // Force HTTPS pendant 2 ans, sous-domaines + preload.
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  // Empêche le MIME sniffing.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Limite les fuites de Referer.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Désactive les API navigateur sensibles par défaut.
  {
    key: "Permissions-Policy",
    value: [
      "accelerometer=()",
      "camera=()",
      "geolocation=()",
      "gyroscope=()",
      "magnetometer=()",
      "microphone=()",
      "payment=()",
      "usb=()",
      "interest-cohort=()",
    ].join(", "),
  },
  // Bloque l'embedding par d'autres sites (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  // Isolation cross-origin (renforce Spectre / SharedArrayBuffer).
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  // Désactive le legacy XSS auditor (déprécié, mais on neutralise).
  { key: "X-XSS-Protection", value: "0" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false, // ne pas leaker "X-Powered-By: Next.js"

  async headers() {
    return [
      {
        source: "/:path*",
        headers: staticSecurityHeaders,
      },
    ];
  },

  // Forcer HTTPS en prod (redirection 308).
  async redirects() {
    if (!isProd) return [];
    return [
      {
        source: "/:path*",
        has: [{ type: "header", key: "x-forwarded-proto", value: "http" }],
        destination: "https://:host/:path*",
        permanent: true,
      },
    ];
  },

  images: {
    // Domaines images : allow-list stricte (anti-SSRF via next/image).
    remotePatterns: (process.env.IMAGE_REMOTE_PATTERNS ?? "")
      .split(",")
      .filter(Boolean)
      .map((host) => ({ protocol: "https" as const, hostname: host.trim() })),
  },

  experimental: {
    // Active la génération de nonce côté Next pour les Server Components.
    // Voir middleware.ts pour l'injection.
  },
};

export default nextConfig;
