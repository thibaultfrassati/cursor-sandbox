export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-8 px-6 py-16">
      <header>
        <p className="text-sm uppercase tracking-widest text-emerald-400">Cursor Sandbox</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
          Atelier d&apos;agents IA pour applis web modernes
        </h1>
        <p className="mt-4 text-lg text-neutral-300">
          Stack : Next.js 15, TypeScript strict, Tailwind, Pino, OpenTelemetry, GitHub Actions. Une
          équipe d&apos;agents Cursor pilote la sécurité, les tests, le DevOps, l&apos;observabilité
          et l&apos;amélioration continue.
        </p>
      </header>

      <section className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6">
        <h2 className="text-xl font-semibold">État du système</h2>
        <ul className="mt-3 space-y-1 text-sm text-neutral-300">
          <li>
            Healthcheck :{' '}
            <a className="text-emerald-400 underline-offset-4 hover:underline" href="/api/health">
              /api/health
            </a>
          </li>
          <li>
            Documentation : <code className="text-neutral-200">docs/ROADMAP.md</code>
          </li>
          <li>
            Agents : <code className="text-neutral-200">agents/</code>
          </li>
        </ul>
      </section>

      <footer className="text-sm text-neutral-500">
        Étape 1/5 — Bootstrap & Fondations. Prochain : Sécurité by design.
      </footer>
    </main>
  );
}
