import { afterEach, describe, expect, it, vi } from "vitest";
import { getSystemStatus } from "@/lib/health";
import { GET } from "@/app/api/health/route";

afterEach(() => vi.unstubAllGlobals());

function live() {
  return Response.json({ status: "ok", service: "backend", product_name: "Test workspace" });
}

describe("service health", () => {
  it("exposes frontend liveness without dependency claims", async () => {
    const response = GET();
    expect(await response.json()).toEqual({ status: "ok", service: "frontend" });
  });
  it("uses live results and the configured product name", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(live()).mockResolvedValueOnce(Response.json({
      status: "ready", checks: { postgres_pgvector: "ok", redis: "ok" },
    })));
    expect(await getSystemStatus()).toEqual({
      productName: "Test workspace", status: "ready",
      checks: { backend: "ok", postgres_pgvector: "ok", redis: "ok" },
    });
  });
  it("preserves dependency failures returned with HTTP 503", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(live()).mockResolvedValueOnce(Response.json({
      status: "degraded", checks: { postgres_pgvector: "ok", redis: "unavailable" },
    }, { status: 503 })));
    const result = await getSystemStatus();
    expect(result.status).toBe("degraded");
    expect(result.checks.redis).toBe("unavailable");
    expect(result.checks.postgres_pgvector).toBe("ok");
  });
  it("does not report a failed connection as healthy", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("sensitive error")));
    const result = await getSystemStatus();
    expect(result.status).toBe("unavailable");
    expect(JSON.stringify(result)).not.toContain("sensitive error");
  });
  it("rejects contradictory readiness data", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(live()).mockResolvedValueOnce(Response.json({
      status: "ready", checks: { postgres_pgvector: "unavailable", redis: "ok" },
    })));
    expect((await getSystemStatus()).status).toBe("degraded");
  });
});
