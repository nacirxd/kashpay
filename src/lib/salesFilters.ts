import { reportWindow, saleCurrency, type ReportRange, type ReportSale } from "@/lib/reportAnalytics";

export interface SellerSale extends ReportSale {
  buyer_whatsapp?: string | null;
  payment_phone?: string | null;
  utm_medium?: string | null;
  utm_content?: string | null;
}
export interface SalesFilters {
  status: string; query: string; product: string; method: string;
  currency: string; range: ReportRange; from: string; to: string;
}
export const DEFAULT_SALES_FILTERS: SalesFilters = {
  status: "all", query: "", product: "all", method: "all", currency: "all", range: "all", from: "", to: "",
};
export function filterSales(sales: SellerSale[], filters: SalesFilters, now: number) {
  const window = reportWindow(filters.range, now, filters.from, filters.to);
  if (!window.valid) return [];
  const query = filters.query.trim().toLowerCase();
  return sales.filter((sale) => {
    const time = Date.parse(sale.created_at);
    return (filters.status === "all" || sale.status === filters.status)
      && (filters.product === "all" || sale.product_id === filters.product)
      && (filters.method === "all" || (sale.payment_method || sale.gateway || "unknown") === filters.method)
      && (filters.currency === "all" || saleCurrency(sale) === filters.currency)
      && time >= window.start && time < window.end
      && (!query || [sale.id, sale.buyer_name, sale.buyer_email, sale.buyer_whatsapp, sale.products?.nome].some((value) => value?.toLowerCase().includes(query)));
  });
}