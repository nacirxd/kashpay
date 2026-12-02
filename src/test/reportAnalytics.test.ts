import { describe, expect, it } from "vitest";
import { filterReportSales, reportWindow, reportStats, reportSeries, reportComparison, type ReportSale } from "@/lib/reportAnalytics";
const now = Date.parse("2026-12-02T23:48:00Z");
const sale = (status: string, valor: number, created_at = "2026-12-02T23:00:00Z", currency = "MZN"): ReportSale => ({ id: `${status}-${valor}`, status, valor, created_at, products: { nome: "Real", currency } });
describe("real-data report projections", () => {
  it("counts revenue only from approved payments, not pending, failed or refunded", () => {
    expect(reportStats([sale("approved", 197), sale("pending", 100), sale("failed", 30), sale("refunded", 20)])).toMatchObject({ revenue: 197, transactions: 4, approved: 1, pending: 1, failed: 1, ticket: 197, approvalRate: 25, refundedAmount: 20, volume: 347 });
  });
  it("separates MZN and ZAR instead of adding currencies", () => {
    const window = reportWindow("today", now);
    const sales = [sale("approved", 197), sale("approved", 50, undefined, "ZAR")];
    expect(reportStats(filterReportSales(sales, window, "MZN")).revenue).toBe(197);
    expect(reportStats(filterReportSales(sales, window, "ZAR")).revenue).toBe(50);
  });
  it("uses Maputo's calendar day including its midnight boundary", () => {
    const window = reportWindow("today", now);
    expect(window.start).toBe(Date.parse("2026-12-02T22:00:00Z"));
    expect(filterReportSales([sale("approved", 1, "2026-12-02T21:59:59Z"), sale("approved", 2, "2026-12-02T22:00:00Z")], window, "MZN").map(s => s.valor)).toEqual([2]);
  });
  it("creates inclusive custom dates and rejects inverted ranges", () => {
    const window = reportWindow("custom", now, "2026-11-01", "2026-11-30");
    expect(window.end).toBe(Date.parse("2026-11-30T22:00:00Z"));
    expect(filterReportSales([sale("approved", 99, "2026-11-30T21:59:59Z")], window, "MZN")).toHaveLength(1);
    expect(reportWindow("custom", now, "2026-12-03", "2026-12-01").valid).toBe(false);
  });
  it("supports seven, thirty and ninety calendar-day windows", () => {
    for (const [range, days] of [["7d", 7], ["30d", 30], ["90d", 90]] as const) {
      const window = reportWindow(range, now);
      expect((window.end - window.start) / 86400000).toBe(days);
      expect(window.start - window.previousStart).toBe(days * 86400000);
    }
  });
  it("handles this month, previous month and current year", () => {
    expect(reportWindow("month", now).start).toBe(Date.parse("2026-11-30T22:00:00Z"));
    expect(reportWindow("previous-month", now).start).toBe(Date.parse("2026-10-31T22:00:00Z"));
    expect(reportWindow("year", now).start).toBe(Date.parse("2025-12-31T22:00:00Z"));
  });
  it("does not invent previous-period growth without prior data", () => {
    expect(reportComparison(197, 0, 1, 0)).toBeNull();
    expect(reportComparison(197, 100, 1, 1)).toBe(97);
  });
  it("daily, weekly and monthly charts retain exactly the same approved revenue", () => {
    const window = reportWindow("30d", now);
    const sales = [sale("approved", 197), sale("pending", 50)];
    for (const interval of ["day", "week", "month"] as const) {
      expect(reportSeries(sales, window, interval).reduce((sum, row) => sum + row.revenue, 0)).toBe(197);
      expect(reportSeries(sales, window, interval).reduce((sum, row) => sum + row.transactions, 0)).toBe(2);
    }
  });
});