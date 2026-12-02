import { describe, expect, it } from "vitest";
import { buildReportCSV, reportCsvCell } from "@/lib/reportDownloads";
describe("report CSV safety and real metrics", () => {
  it("neutralizes spreadsheet formulas in user-supplied fields", () => {
    expect(reportCsvCell("=HYPERLINK(\"evil\")")).toBe('"\'=HYPERLINK(""evil"")"');
    expect(reportCsvCell("  +CMD")).toBe('"\'  +CMD"');
  });
  it("includes KashPay, the selected period, currency and only approved revenue", () => {
    const csv = buildReportCSV([
      { id: "a", status: "approved", valor: 197, created_at: "2026-12-03T00:00:00Z" },
      { id: "b", status: "pending", valor: 100, created_at: "2026-12-03T00:00:00Z" },
    ], "03/12/2026", "MZN");
    expect(csv).toContain('"KashPay","Relatório financeiro"');
    expect(csv).toContain('"Período","03/12/2026"');
    expect(csv).toContain('"Moeda","MZN"');
    expect(csv).toContain('"Receita aprovada","197.00"');
    expect(csv).toContain('"Transações","2"');
  });
});