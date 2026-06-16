/**
 * Garde-fou anti-SSRF pour les requêtes sortantes contrôlées par l'utilisateur.
 * OWASP A10 — n'autoriser que des hôtes explicitement listés, bloquer les
 * adresses internes/privées et les schémas non HTTP(S).
 */

const ALLOWED_HOSTS = new Set<string>([
  // Renseigner les hôtes externes légitimes.
  // "api.partenaire.com",
]);

const PRIVATE_IP_RE =
  /^(127\.|10\.|192\.168\.|169\.254\.|::1$|fc00:|fe80:|172\.(1[6-9]|2\d|3[0-1])\.)/;

export function assertSafeUrl(rawUrl: string): URL {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new Error("URL invalide");
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("Schéma non autorisé");
  }
  // Bloque l'accès aux ressources internes (metadata cloud, localhost, etc.).
  if (PRIVATE_IP_RE.test(url.hostname) || url.hostname === "localhost") {
    throw new Error("Cible interne interdite");
  }
  if (ALLOWED_HOSTS.size > 0 && !ALLOWED_HOSTS.has(url.hostname)) {
    throw new Error("Hôte non autorisé (allowlist)");
  }
  return url;
}
