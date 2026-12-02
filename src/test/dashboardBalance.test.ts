import { describe, expect, it } from "vitest";
import { dashboardBalance } from "@/lib/dashboardBalance";

describe("dashboard preserves the existing finance balance", () => {
  const now = Date.parse("2026-12-02T12:00:00Z");
  it("counts approved sales released after seven days, not newer or unpaid sales", () => {
    expect(dashboardBalance([
      { status: "approved", valor: 1500, created_at: "2026-11-25T12:00:00Z" },
      { status: "approved", valor: 750, created_at: "2026-11-26T12:00:00Z" },
      { status: "pending", valor: 2000, created_at: "2026-11-20T12:00:00Z" },
    ], [], now)).toBe(1500);
  });
  it("deducts pending and completed withdrawals but not rejected ones", () => {
    expect(dashboardBalance([{ status: "approved", valor: 1500, created_at: "2026-11-20T12:00:00Z" }], [
      { status: "pendente", valor: 100 }, { status: "aprovado", valor: 200 },
      { status: "pago", valor: 300 }, { status: "rejeitado", valor: 400 },
    ], now)).toBe(900);
  });
});