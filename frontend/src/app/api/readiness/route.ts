import { getSystemStatus } from "@/lib/health";

export const dynamic = "force-dynamic";

export async function GET() {
  const system = await getSystemStatus();
  return Response.json(system, {
    status: system.status === "ready" ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
