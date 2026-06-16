# Politique de sécurité

Sécurité *by design*, alignée **OWASP Top 10:2021**. Ce dépôt étant un bac à
sable, ce document sert de **base de référence** à activer dès qu'une
application (Next.js / Auth.js v5 / OIDC) y est ajoutée.

## Signalement d'une vulnérabilité

Ne pas ouvrir d'issue publique pour une faille. Utiliser la divulgation privée
GitHub (*Security advisories*) ou contacter le mainteneur. Objectif d'accusé de
réception : 72 h.

## Garde-fous automatisés (déjà configurés)

- [x] **Audit des dépendances** — `.github/dependabot.yml` (npm + GitHub Actions) → OWASP A06
- [x] **SAST** — `.github/workflows/codeql.yml` (`security-extended`) → A01/A03
- [x] **Scan de secrets** — `.github/workflows/gitleaks.yml` + `.gitleaks.toml` → A07
- [x] **Pas de secret en clair** — `.env.example` + `.gitignore` (`.env*` ignoré) → A05
- [x] **Moindre privilège CI** — `permissions: contents: read` par défaut dans les workflows

## En-têtes de sécurité (à appliquer côté app)

Référence directement applicable pour **Next.js** (`next.config.mjs`). Adapter
la CSP à vos domaines (éviter `unsafe-inline`/`unsafe-eval` ; préférer un nonce).

```js
const securityHeaders = [
  // HSTS : forcer HTTPS (activer seulement quand HTTPS est garanti)
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  // Empêche le MIME-sniffing
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Limite les données envoyées dans le Referer
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Anti-clickjacking
  { key: "X-Frame-Options", value: "DENY" },
  // Réduit la surface d'API navigateur
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // CSP — deny by default ; restreindre aux origines réellement nécessaires
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self'",
      "img-src 'self' data:",
      "font-src 'self'",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
    ].join("; "),
  },
];

/** @type {import('next').NextConfig} */
export default {
  poweredByHeader: false, // ne pas divulguer la stack
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};
```

## Autorisation : *deny by default*

Tout endpoint sensible exige une autorisation explicite. Patron Auth.js v5 :

```ts
import { auth } from "@/auth";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  // Refus par défaut : aucune session => 401
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  // RBAC explicite : 403 si le rôle ne couvre pas l'action
  if (session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  // ... logique métier
}
```

## Validation des entrées (Zod)

Valider/sanitiser **toute** entrée au bord (body, query, params). Ne jamais
faire confiance au client.

```ts
import { z } from "zod";

const schema = z.object({
  email: z.string().email(),
  age: z.coerce.number().int().min(0).max(120),
});

const parsed = schema.safeParse(await req.json());
if (!parsed.success) {
  return Response.json({ error: parsed.error.flatten() }, { status: 400 });
}
```

## Journalisation

- Masquer PII et credentials (jamais de mot de passe, token, cookie de session en clair).
- Logger les événements d'authz (succès/échec) sans données sensibles.
- Ne pas renvoyer de stack trace détaillée au client en production.

## Gestion des secrets

- Aucun secret réel dans le repo (`.env*` git-ignoré ; seul `.env.example` est versionné).
- Source de vérité : coffre (Doppler / HashiCorp Vault / secrets du provider).
- Rotation régulière ; tokens à privilèges minimaux et portée restreinte.
