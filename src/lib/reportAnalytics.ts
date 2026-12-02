import { formatMZN, formatAOA } from "@/lib/currency";

export interface ReportSale {
  id: string; valor: number; status: string; created_at: string;
  product_id?: string; buyer_name?: string | null; buyer_email?: string | null;
  payment_method?: string | null; gateway?: string | null;
  utm_source?: string | null; utm_campaign?: string | null;
  currency?: string | null; products?: { nome: string; currency?: string | null } | null;
}
export type ReportRange = "today" | "7d" | "30d" | "90d" | "month" | "previous-month" | "year" | "custom" | "all";
export type ReportInterval = "day" | "week" | "month";
export const REPORT_RANGES: { key: ReportRange; label: string }[] = [
  { key: "today", label: "Hoje" }, { key: "7d", label: "Últimos 7 dias" },
  { key: "30d", label: "Últimos 30 dias" }, { key: "90d", label: "Últimos 90 dias" },
  { key: "month", label: "Este mês" }, { key: "previous-month", label: "Mês anterior" },
  { key: "year", label: "Ano atual" }, { key: "custom", label: "Personalizado" },
  { key: "all", label: "Todo o período" },
];
const DAY = 86_400_000;
const OFFSET = 7_200_000;
export function localDateKey(value: number | string) {
  return new Date((typeof value === "number" ? value : Date.parse(value)) + OFFSET).toISOString().slice(0, 10);
}
const dayStart = (value: string) => Date.parse(`${value}T00:00:00+02:00`);
const labelDate = (value: number) => new Date(value + OFFSET).toLocaleDateString("pt-BR", { timeZone: "UTC" });
export function reportWindow(range: ReportRange, now: number, from = "", to = "") {
  const local = new Date(now + OFFSET);
  const today = dayStart(localDateKey(now));
  let start = today, end = today + DAY;
  if (range === "7d") start = today - 6 * DAY;
  if (range === "30d") start = today - 29 * DAY;
  if (range === "90d") start = today - 89 * DAY;
  if (range === "month") start = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), 1) - OFFSET;
  if (range === "previous-month") {
    start = Date.UTC(local.getUTCFullYear(), local.getUTCMonth() - 1, 1) - OFFSET;
    end = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), 1) - OFFSET;
  }
  if (range === "year") start = Date.UTC(local.getUTCFullYear(), 0, 1) - OFFSET;
  if (range === "custom") { start = dayStart(from); end = dayStart(to) + DAY; }
  if (range === "all") start = 0;
  const valid = Number.isFinite(start) && Number.isFinite(end) && end > start;
  const duration = valid ? end - start : 0;
  return { start, end, valid, previousStart: start - duration, previousEnd: start,
    label: valid ? range === "all" ? "Todo o período" : `${labelDate(start)} — ${labelDate(end - 1)}` : "Selecione um período válido" };
}
export function saleCurrency(sale: ReportSale) {
  return (sale.currency || sale.products?.currency || "MZN").toUpperCase();
}
export function reportMoney(value: number, currency: string) {
  if (currency === "MZN") return formatMZN(value);
  if (currency === "AOA") return formatAOA(value);
  return `${currency} ${value.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
export function filterReportSales(sales: ReportSale[], window: ReturnType<typeof reportWindow>, currency: string, previous = false) {
  if (!window.valid) return [];
  const start = previous ? window.previousStart : window.start;
  const end = previous ? window.previousEnd : window.end;
  return sales.filter(s => saleCurrency(s) === currency && Date.parse(s.created_at) >= start && Date.parse(s.created_at) < end);
}
export const isFailed = (status: string) => ["failed", "rejected", "cancelled", "canceled", "expired", "error"].includes(status);
export function reportStats(sales: ReportSale[]) {
  const approved = sales.filter(s => s.status === "approved");
  const revenue = approved.reduce((sum, s) => sum + Number(s.valor), 0);
  return { revenue, volume: sales.reduce((sum, s) => sum + Number(s.valor), 0), transactions: sales.length,
    approved: approved.length, pending: sales.filter(s => s.status === "pending").length,
    failed: sales.filter(s => isFailed(s.status)).length,
    refunded: sales.filter(s => ["refunded", "chargeback"].includes(s.status)).length,
    refundedAmount: sales.filter(s => ["refunded", "chargeback"].includes(s.status)).reduce((sum, s) => sum + Number(s.valor), 0),
    ticket: approved.length ? revenue / approved.length : 0,
    approvalRate: sales.length ? approved.length / sales.length * 100 : 0 };
}
export function reportComparison(current: number, previous: number, currentCount: number, previousCount: number) {
  if (!currentCount || !previousCount || !previous) return null;
  return (current - previous) / previous * 100;
}
export function reportSeries(sales: ReportSale[], window: ReturnType<typeof reportWindow>, interval: ReportInterval) {
  if (!window.valid) return [];
  const start = window.start || Math.min(...sales.map(s => Date.parse(s.created_at)));
  if (!Number.isFinite(start)) return [];
  const keyFor = (time: number) => {
    if (interval === "month") return localDateKey(time).slice(0, 7);
    if (interval === "week") return localDateKey(start + Math.floor((time - start) / (7 * DAY)) * 7 * DAY);
    return localDateKey(time);
  };
  const buckets = new Map<string, { date: string; label: string; revenue: number; volume: number; transactions: number; approved: number; failed: number; pending: number }>();
  // Populate full calendar periods, including days with no transactions.
  for (let time = start; time < window.end; time += DAY) {
    const key = keyFor(time);
    if (!buckets.has(key)) buckets.set(key, { date: key, label: interval === "month" ? `${key.slice(5)}/${key.slice(0, 4)}` : `${key.slice(8)}/${key.slice(5, 7)}`, revenue: 0, volume: 0, transactions: 0, approved: 0, failed: 0, pending: 0 });
  }
  for (const sale of sales) {
    const row = buckets.get(keyFor(Date.parse(sale.created_at)));
    if (!row) continue;
    row.transactions++; row.volume += Number(sale.valor);
    if (sale.status === "approved") { row.approved++; row.revenue += Number(sale.valor); }
    if (sale.status === "pending") row.pending++;
    if (isFailed(sale.status)) row.failed++;
  }
  return [...buckets.values()].sort((a, b) => a.date.localeCompare(b.date));
}
export const PAYMENT_NAMES: Record<string, string> = { mpesa: "M-Pesa", emola: "e-Mola", mcx_express: "Express", multicaixa_express: "Express", referencia: "Referência bancária", paypay: "PayPay" };
export const STATUS_NAMES: Record<string, string> = { approved: "Aprovado", pending: "Pendente", failed: "Falhado", rejected: "Rejeitado", cancelled: "Cancelado", canceled: "Cancelado", expired: "Expirado", error: "Erro", refunded: "Reembolsado", chargeback: "Chargeback" };
export const paymentName = (s: ReportSale) => { const key = (s.payment_method || s.gateway || "").toLowerCase(); return PAYMENT_NAMES[key] || key || "Não informado"; };