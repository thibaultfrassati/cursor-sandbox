/**
 * Garde anti-SSRF pour les requêtes sortantes pilotées par une entrée utilisateur.
 *
 * Bloque : schémas non-http(s), hôtes internes/loopback/link-local, et plages
 * d'adresses privées (RFC 1918, etc.). Référence OWASP A10:2021 (SSRF).
 *
 * NB : pour une protection complète, résoudre le DNS et revérifier l'IP juste
 * avant la connexion (anti rebind), idéalement via un proxy de sortie maîtrisé.
 */

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "metadata.google.internal",
]);

function isPrivateIPv4(host: string): boolean {
  const m = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return false;
  const [a, b] = [Number(m[1]), Number(m[2])];
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // loopback
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 169 && b === 254) return true; // link-local (incl. cloud metadata 169.254.169.254)
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  return false;
}

export class SsrfBlockedError extends Error {
  public readonly status = 400 as const;
  constructor(reason: string) {
    super(`URL refusée (SSRF) : ${reason}`);
    this.name = "SsrfBlockedError";
  }
}

/**
 * Valide une URL fournie par l'utilisateur avant un fetch sortant.
 * Retourne l'URL normalisée ou lève SsrfBlockedError.
 */
export function assertSafeUrl(raw: string, allowedHosts?: string[]): URL {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new SsrfBlockedError("URL malformée.");
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new SsrfBlockedError(`schéma non autorisé '${url.protocol}'.`);
  }

  const host = url.hostname.toLowerCase();

  if (allowedHosts && allowedHosts.length > 0) {
    if (!allowedHosts.includes(host)) {
      throw new SsrfBlockedError("hôte hors liste blanche.");
    }
    return url;
  }

  if (BLOCKED_HOSTNAMES.has(host) || host.endsWith(".internal") || host.endsWith(".local")) {
    throw new SsrfBlockedError("hôte interne.");
  }
  if (host === "::1" || host.startsWith("fc") || host.startsWith("fd") || host.startsWith("fe80")) {
    throw new SsrfBlockedError("adresse IPv6 privée/loopback.");
  }
  if (isPrivateIPv4(host)) {
    throw new SsrfBlockedError("adresse IPv4 privée/loopback.");
  }

  return url;
}
