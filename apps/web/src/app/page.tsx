const pillars = [
  {
    title: "Sécurité by design",
    description:
      "En-têtes OWASP, validation d'environnement, secrets hors du code, audit des dépendances.",
  },
  {
    title: "CI/CD intégré",
    description:
      "Lint, typecheck, tests unitaires et e2e, build et scan de sécurité à chaque push.",
  },
  {
    title: "Observabilité",
    description:
      "Logs structurés (pino), endpoint de santé, prêt pour métriques et traces OpenTelemetry.",
  },
  {
    title: "Amélioration continue",
    description:
      "Une équipe d'agents IA propose et applique des optimisations en boucle.",
  },
];

const agents = [
  "Orchestrateur",
  "Sécurité",
  "Tests / QA",
  "Déploiement",
  "Observabilité",
  "Revue de code",
];

export default function Home() {
  return (
    <main className="mx-auto flex max-w-5xl flex-1 flex-col gap-12 px-6 py-16">
      <header className="flex flex-col gap-4">
        <span className="w-fit rounded-full border border-black/10 px-3 py-1 text-xs font-medium uppercase tracking-wide text-foreground/60 dark:border-white/15">
          Next.js 16 · React 19 · TypeScript
        </span>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Agentic Web Platform
        </h1>
        <p className="max-w-2xl text-lg text-foreground/70">
          Une base de projet enterprise-grade, pilotée par une équipe
          d&apos;agents IA : sécurité, tests, déploiement et observabilité, en
          amélioration continue.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        {pillars.map((pillar) => (
          <article
            key={pillar.title}
            className="rounded-xl border border-black/10 p-5 transition-colors hover:border-black/20 dark:border-white/10 dark:hover:border-white/20"
          >
            <h2 className="text-lg font-semibold">{pillar.title}</h2>
            <p className="mt-2 text-sm text-foreground/70">
              {pillar.description}
            </p>
          </article>
        ))}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-foreground/60">
          L&apos;équipe d&apos;agents
        </h2>
        <ul className="flex flex-wrap gap-2">
          {agents.map((agent) => (
            <li
              key={agent}
              className="rounded-lg border border-black/10 px-3 py-1.5 text-sm dark:border-white/10"
            >
              {agent}
            </li>
          ))}
        </ul>
      </section>

      <footer className="mt-auto text-sm text-foreground/50">
        <a className="underline underline-offset-4" href="/api/health">
          /api/health
        </a>{" "}
        · Voir <code>docs/</code> pour l&apos;architecture des agents et la
        roadmap.
      </footer>
    </main>
  );
}
