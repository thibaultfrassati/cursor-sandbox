export default function HomePage() {
  return (
    <main>
      <h1>Secure-by-design baseline</h1>
      <p>
        This starter ships with hardened security headers, a per-request CSP
        nonce, Auth.js v5 with OIDC + RBAC, Zod input validation, rate limiting,
        and CSRF defenses — all deny-by-default.
      </p>
      <ul>
        <li>
          <code>GET /api/secure</code> — protected route (requires a session).
        </li>
        <li>
          <code>POST /api/secure</code> — RBAC + Zod + CSRF + rate-limited.
        </li>
      </ul>
    </main>
  );
}
