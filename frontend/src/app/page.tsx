import { getSystemStatus } from "@/lib/health";

export const dynamic = "force-dynamic";

export default async function Home() {
  const system = await getSystemStatus();
  const labels = {
    backend: "Backend API",
    postgres_pgvector: "PostgreSQL + pgvector",
    redis: "Redis",
  };
  return (
    <main>
      <header><span className="brand">{system.productName}</span><span className="badge">Synthetic demonstration data</span></header>
      <section aria-labelledby="setup-title" className="panel">
        <p className="eyebrow">M0 · LOCAL FOUNDATION</p>
        <h1 id="setup-title">From evidence to explainable decisions.</h1>
        <p className="intro">AI recommends. An authorised human makes the final decision.</p>
        <div className="status" role="status">
          <strong>{system.status === "ready" ? "All services are ready" : system.status === "degraded" ? "Dependencies need attention" : "Backend is unavailable"}</strong>
          <p>These results come from live service checks. Refresh to check again.</p>
        </div>
        <ul className="checks" aria-label="Live dependency checks">
          {Object.entries(system.checks).map(([key, value]) => (
            <li key={key}><span>{labels[key as keyof typeof labels]}</span><span className={value === "ok" ? "good" : "warning"}>{value === "ok" ? "Ready" : "Unavailable"}</span></li>
          ))}
        </ul>
        {/* A full reload reruns the server checks and provides a keyboard-accessible retry. */}
        <a className="button" href="/">Refresh health checks</a>
        <p className="footnote">Setup milestone only. Case review and decisions arrive in later milestones.</p>
      </section>
      <footer>Health checks report service availability. No risk scores or performance metrics are generated here.</footer>
    </main>
  );
}
