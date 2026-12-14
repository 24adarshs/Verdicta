import { expect, test } from "@playwright/test";

test("M0 stack exposes live health and an inspectable setup page", async ({ page, request }) => {
  const live = await request.get("/api/health");
  expect(live.ok()).toBeTruthy();
  expect(await live.json()).toEqual({ status: "ok", service: "frontend" });
  const ready = await request.get("/api/readiness");
  const system = await ready.json();
  expect(ready.status()).toBe(system.status === "ready" ? 200 : 503);
  if (process.env.EXPECT_READY === "1") {
    expect(system.status).toBe("ready");
    expect(system.checks).toEqual({ backend: "ok", postgres_pgvector: "ok", redis: "ok" });
  }
  const message = system.status === "ready" ? "All services are ready" :
    system.status === "degraded" ? "Dependencies need attention" : "Backend is unavailable";
  await page.goto("/");
  await expect(page.getByText(system.productName, { exact: true })).toBeVisible();
  await expect(page.getByText("Synthetic demonstration data", { exact: true })).toBeVisible();
  await expect(page.getByRole("status")).toContainText(message);
  await expect(page.getByText("AI recommends. An authorised human makes the final decision.")).toBeVisible();
  await page.getByRole("link", { name: "Refresh health checks" }).click();
  await expect(page.getByRole("status")).toContainText(message);
});

test("setup remains readable at a phone width", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});
