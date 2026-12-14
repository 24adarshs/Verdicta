import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Home from "@/app/page";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it("keeps the human-control and synthetic-data notices visible when the API is down", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("connection failed")));
  render(await Home());
  expect(screen.getByText("Synthetic demonstration data")).toBeTruthy();
  expect(screen.getByText("AI recommends. An authorised human makes the final decision.")).toBeTruthy();
  expect(screen.getByRole("status").textContent).toContain("Backend is unavailable");
  expect(screen.getAllByText("Unavailable")).toHaveLength(3);
  expect(screen.getByRole("link", { name: "Refresh health checks" }).getAttribute("href")).toBe("/");
});
