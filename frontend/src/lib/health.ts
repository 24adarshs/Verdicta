export type CheckStatus = "ok" | "unavailable";
export type SystemStatus = {
  productName: string;
  status: "ready" | "degraded" | "unavailable";
  checks: { backend: CheckStatus; postgres_pgvector: CheckStatus; redis: CheckStatus };
};

type Readiness = {
  status: "ready" | "degraded";
  checks: { postgres_pgvector: CheckStatus; redis: CheckStatus };
};

function isCheck(value: unknown): value is CheckStatus {
  return value === "ok" || value === "unavailable";
}

function parseReadiness(value: unknown): Readiness {
  const candidate = value as Partial<Readiness> | null;
  if (!candidate || !candidate.checks ||
      !isCheck(candidate.checks.postgres_pgvector) || !isCheck(candidate.checks.redis) ||
      (candidate.status !== "ready" && candidate.status !== "degraded") ||
      (candidate.status === "ready") !==
        (candidate.checks.postgres_pgvector === "ok" && candidate.checks.redis === "ok")) {
    throw new Error("Invalid readiness response");
  }
  return {
    status: candidate.status,
    checks: {
      postgres_pgvector: candidate.checks.postgres_pgvector,
      redis: candidate.checks.redis,
    },
  };
}

export async function getSystemStatus(): Promise<SystemStatus> {
  const fallback: SystemStatus = {
    productName: "Risk & compliance workspace",
    status: "unavailable",
    checks: { backend: "unavailable", postgres_pgvector: "unavailable", redis: "unavailable" },
  };
  const base = process.env.BACKEND_URL ?? "http://127.0.0.1:8000";
  try {
    const live = await fetch(`${base}/health`, { cache: "no-store", signal: AbortSignal.timeout(4000) });
    const body = await live.json();
    if (!live.ok || body.status !== "ok" || body.service !== "backend" ||
        typeof body.product_name !== "string" || !body.product_name.trim()) {
      return fallback;
    }
    const running: SystemStatus = {
      ...fallback, productName: body.product_name, status: "degraded",
      checks: { ...fallback.checks, backend: "ok" },
    };
    try {
      const response = await fetch(`${base}/ready`, { cache: "no-store", signal: AbortSignal.timeout(4000) });
      const readiness = parseReadiness(await response.json());
      if (response.status !== (readiness.status === "ready" ? 200 : 503)) return running;
      return { ...running, status: readiness.status, checks: { backend: "ok", ...readiness.checks } };
    } catch {
      return running;
    }
  } catch {
    return fallback;
  }
}
