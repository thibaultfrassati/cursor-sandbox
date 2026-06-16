// @ts-check

/**
 * Configuration Next.js durcie.
 * Les en-têtes dynamiques (CSP avec nonce, HSTS) sont posés dans `src/middleware.ts`.
 * Ici on ajoute un filet de sécurité statique + bonnes pratiques.
 */
const nextConfig = {
  reactStrictMode: true,
  // Ne pas divulguer la stack via l'en-tête `X-Powered-By`.
  poweredByHeader: false,

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
