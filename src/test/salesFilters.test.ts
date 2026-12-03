import { describe, expect, it } from "vitest";
import { DEFAULT_SALES_FILTERS, filterSales, type SellerSale } from "@/lib/salesFilters";
import { buildSalesCSV } from "@/lib/exportReports";
import { csvCell } from "@/lib/csvCell";

const rows: SellerSale[] = [
  { id: "one", product_id: "a", status: "approved", created_at: "2026-12-02T22:00:00Z", valor: 197, buyer_name: "Ana", payment_method: "mpesa", products: { nome: "Curso", currency: "MZN" } },
  { id: "two", product_id: "b", status: "pending", created_at: "2026-12-03T21:59:59Z", valor: 400, buyer_email: "bruno@example.test", payment_method: "emola", products: { nome: "Livro", currency: "AOA" } },
  { id: "three", product_id: "a", status: "refunded", created_at: "2026-12-03T22:00:00Z", valor: 197, payment_method: "mpesa", products: { nome: "Curso", currency: "MZN" } },
];
const now = Date.parse("2026-12-04T12:00:00Z");
describe("sales filters and CSV", () => {
  it("pending filter excludes refunded sales", () => { expect(filterSales(rows, { ...DEFAULT_SALES_FILTERS, status: "pending" }, now).map(s => s.id)).toEqual(["two"]); });
  it("combines product, method and currency filters", () => { expect(filterSales(rows, { ...DEFAULT_SALES_FILTERS, product: "a", method: "mpesa", currency: "MZN" }, now).map(s => s.id)).toEqual(["one", "three"]); });
  it("searches buyers and product names", () => { expect(filterSales(rows, { ...DEFAULT_SALES_FILTERS, query: "BRUNO" }, now).map(s => s.id)).toEqual(["two"]); expect(filterSales(rows, { ...DEFAULT_SALES_FILTERS, query: "Curso" }, now)).toHaveLength(2); });
  it("uses Maputo midnight and inclusive custom end date", () => { expect(filterSales(rows, { ...DEFAULT_SALES_FILTERS, range: "custom", from: "2026-12-03", to: "2026-12-03" }, now).map(s => s.id)).toEqual(["one", "two"]); });
  it("rejects invalid custom date windows", () => { expect(filterSales(rows, { ...DEFAULT_SALES_FILTERS, range: "custom", from: "2026-12-04", to: "2026-12-03" }, now)).toEqual([]); });
  it("exports the exact filtered rows and their currencies", () => { const csv = buildSalesCSV(filterSales(rows, { ...DEFAULT_SALES_FILTERS, status: "pending" }, now)); expect(csv).toContain('"two"'); expect(csv).not.toContain('"one"'); expect(csv).toContain('400.00,"AOA"'); });
  it("escapes separators, quotes and buyer formulas in both serializers", () => { expect(csvCell('a,"b"')).toBe('"a,""b"""'); expect(csvCell("  =1+1")).toBe('"\'  =1+1"'); expect(buildSalesCSV([{ ...rows[0], buyer_name: "  =1+1" }])).toContain('"\'  =1+1"'); });
});