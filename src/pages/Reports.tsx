import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion, MotionConfig } from "framer-motion";
import { BarChart3, ArrowUpRight, ArrowDownRight, Download, FileText, CalendarDays, CheckCircle2, Clock, XCircle, Receipt, TrendingUp, Percent, ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { ReportCharts } from "@/components/reports/ReportCharts";
import { REPORT_RANGES, STATUS_NAMES, reportWindow, reportStats, filterReportSales, reportComparison, reportSeries, reportMoney, saleCurrency, paymentName, isFailed, type ReportRange, type ReportInterval, type ReportSale } from "@/lib/reportAnalytics";
import { buildReportCSV, buildReportPDF, deliverReport } from "@/lib/reportDownloads";
import { formatDateTimeMZ } from "@/lib/timezone";
import "@/components/reports/reports.css";

function Comparison({ value }: { value: number | null }) {
  if (value === null) return <p className="kr-comparison text-muted-foreground">Sem base de comparação</p>;
  const Icon = value >= 0 ? ArrowUpRight : ArrowDownRight;
  return <p className={`kr-comparison ${value >= 0 ? "text-primary" : "text-destructive"}`}><Icon size={12} />{Math.abs(value).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}% <span className="text-muted-foreground">vs. período anterior</span></p>;
}
const chartColors = ["bg-primary", "bg-chart-2", "bg-warning", "bg-chart-4", "bg-destructive"];
const statusColor = (status: string) => status === "approved" ? "text-primary" : status === "pending" ? "text-warning" : isFailed(status) || ["refunded", "chargeback"].includes(status) ? "text-destructive" : "text-muted-foreground";

const Reports = () => {
  const { user } = useAuth();
  const [sales, setSales] = useState<ReportSale[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [range, setRange] = useState<ReportRange>("30d");
  const [currency, setCurrency] = useState("MZN");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [updated, setUpdated] = useState<number>(Date.now());
  const [interval, setInterval] = useState<ReportInterval>("day");
  const [metric, setMetric] = useState<"revenue" | "volume" | "transactions">("revenue");
  const [page, setPage] = useState(0);
  const [pdf, setPdf] = useState<Blob | null>(null);
  const [pdfError, setPdfError] = useState(false);

  const load = async () => {
    if (!user) return;
    setLoading(true); setError(false);
    // Fetch every seller row; don't silently truncate reports at the API's row limit.
    const rows: ReportSale[] = [];
    for (let offset = 0; ; offset += 1000) {
      const result = await supabase.from("sales").select("id, valor, status, created_at, product_id, buyer_name, buyer_email, payment_method, gateway, utm_source, utm_campaign, products!sales_product_id_fkey(nome, currency)").eq("user_id", user.id).order("created_at", { ascending: false }).order("id", { ascending: false }).range(offset, offset + 999);
      if (result.error) { setError(true); setLoading(false); return; }
      rows.push(...(result.data || []));
      if ((result.data || []).length < 1000) break;
    }
    setSales(rows); setUpdated(Date.now()); setLoading(false);
  };
  useEffect(() => { void load(); }, [user]);
  const currencies = useMemo(() => [...new Set(sales.map(saleCurrency))].sort(), [sales]);
  const availableCurrencies = currencies.length ? currencies : ["MZN"];
  const selectedCurrency = availableCurrencies.includes(currency) ? currency : availableCurrencies[0] || "MZN";
  const window = useMemo(() => reportWindow(range, updated, from, to), [range, updated, from, to]);
  const filtered = useMemo(() => filterReportSales(sales, window, selectedCurrency), [sales, window, selectedCurrency]);
  const previous = useMemo(() => range === "all" ? [] : filterReportSales(sales, window, selectedCurrency, true), [sales, window, selectedCurrency, range]);
  const stats = useMemo(() => reportStats(filtered), [filtered]);
  const prior = useMemo(() => reportStats(previous), [previous]);
  const series = useMemo(() => reportSeries(filtered, window, interval), [filtered, window, interval]);
  const money = (value: number) => reportMoney(value, selectedCurrency);
  useEffect(() => { setPage(0); }, [range, from, to, selectedCurrency]);
  useEffect(() => {
    let cancelled = false;
    setPdf(null); setPdfError(false);
    if (loading || error || !filtered.length || !window.valid) return;
    buildReportPDF(filtered, window.label, selectedCurrency).then(blob => { if (!cancelled) setPdf(blob); }).catch(() => { if (!cancelled) setPdfError(true); });
    return () => { cancelled = true; };
  }, [filtered, window, selectedCurrency, loading, error]);
  const comparison = (current: number, previousValue: number) => reportComparison(current, previousValue, stats.transactions, prior.transactions);
  const metrics = [
    { label: "Transações", value: stats.transactions.toLocaleString("pt-BR"), icon: Receipt, comparison: comparison(stats.transactions, prior.transactions), color: "text-chart-2" },
    { label: "Aprovados", value: stats.approved.toLocaleString("pt-BR"), icon: CheckCircle2, comparison: comparison(stats.approved, prior.approved), color: "text-primary" },
    { label: "Pendentes", value: stats.pending.toLocaleString("pt-BR"), icon: Clock, comparison: comparison(stats.pending, prior.pending), color: "text-warning" },
    { label: "Falhados", value: stats.failed.toLocaleString("pt-BR"), icon: XCircle, comparison: comparison(stats.failed, prior.failed), color: "text-destructive" },
    { label: "Ticket médio", value: money(stats.ticket), icon: TrendingUp, comparison: comparison(stats.ticket, prior.ticket), color: "text-chart-2" },
    { label: "Taxa de aprovação", value: `${stats.approvalRate.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`, icon: Percent, comparison: comparison(stats.approvalRate, prior.approvalRate), color: "text-primary" },
  ];
  const channels = useMemo(() => {
    const map = new Map<string, { name: string; count: number; amount: number; approved: number }>();
    filtered.forEach(s => {
      const name = paymentName(s), row = map.get(name) || { name, count: 0, amount: 0, approved: 0 };
      row.count++; if (s.status === "approved") { row.amount += Number(s.valor); row.approved++; }
      map.set(name, row);
    });
    return [...map.values()].sort((a, b) => b.count - a.count);
  }, [filtered]);
  const states = useMemo(() => {
    const map = new Map<string, number>(); filtered.forEach(s => map.set(s.status, (map.get(s.status) || 0) + 1));
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [filtered]);
  const topProducts = useMemo(() => {
    const map = new Map<string, { name: string; count: number; amount: number }>();
    filtered.filter(s => s.status === "approved").forEach(s => {
      const key = s.product_id || s.products?.nome || "Produto";
      const row = map.get(key) || { name: s.products?.nome || "Produto", count: 0, amount: 0 };
      row.count++; row.amount += Number(s.valor); map.set(key, row);
    });
    return [...map.values()].sort((a, b) => b.amount - a.amount).slice(0, 5);
  }, [filtered]);
  const sources = useMemo(() => {
    const map = new Map<string, number>(); filtered.filter(s => s.status === "approved").forEach(s => { const source = s.utm_source || "Direto"; map.set(source, (map.get(source) || 0) + 1); });
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [filtered]);
  const fileName = `kashpay-relatorio-${selectedCurrency.toLowerCase()}-${range}`;
  const exportFile = (type: "pdf" | "csv") => {
    const blob = type === "pdf" ? pdf : new Blob([buildReportCSV(filtered, window.label, selectedCurrency)], { type: "text/csv;charset=utf-8" });
    if (!blob) return;
    void deliverReport(blob, `${fileName}.${type}`).catch(() => toast.error("Não foi possível baixar o relatório."));
  };
  const empty = <div className="kr-empty"><Receipt size={24} /><p>Sem dados neste período.</p></div>;
  return <DashboardLayout><MotionConfig reducedMotion="user"><div className="kp-reports">
    <header className="kr-header"><div><p className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase text-primary"><BarChart3 size={13} />Análise do negócio</p><h1>Relatórios</h1><p className="mt-2 text-sm text-muted-foreground">Uma visão precisa de cada pagamento.</p></div><div className="flex flex-wrap gap-2">
      <Button variant="outline" size="sm" disabled={loading || error || !filtered.length} onClick={() => exportFile("csv")}><Download className="mr-2 h-4 w-4" />Exportar CSV</Button>
      <Button size="sm" disabled={!pdf || loading || error} onClick={() => exportFile("pdf")}><FileText className="mr-2 h-4 w-4" />{!pdf && filtered.length && !pdfError && !loading ? "Preparando PDF" : "Exportar PDF"}</Button>
    </div></header>
    <div className="kr-filters"><div className="flex flex-wrap gap-3 items-center">
      <Select value={range} onValueChange={value => setRange(value as ReportRange)}><SelectTrigger className="w-52" aria-label="Período do relatório"><CalendarDays className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" /><SelectValue /></SelectTrigger><SelectContent>{REPORT_RANGES.map(r => <SelectItem key={r.key} value={r.key}>{r.label}</SelectItem>)}</SelectContent></Select>
      <Select value={selectedCurrency} onValueChange={setCurrency}><SelectTrigger className="w-24" aria-label="Moeda do relatório"><SelectValue /></SelectTrigger><SelectContent>{availableCurrencies.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
      {range === "custom" && <div className="flex flex-wrap items-end gap-2"><div><Label className="text-[10px] text-muted-foreground" htmlFor="report-from">De</Label><Input className="w-40" id="report-from" type="date" value={from} onChange={e => setFrom(e.target.value)} /></div><div><Label className="text-[10px] text-muted-foreground" htmlFor="report-to">Até</Label><Input className="w-40" id="report-to" type="date" value={to} onChange={e => setTo(e.target.value)} /></div></div>}
    </div><div className="flex items-center gap-2"><span className="kr-updated" role="status">{loading ? "Atualizando" : error ? "Atualização indisponível" : `Atualizado às ${new Date(updated).toLocaleTimeString("pt-BR", { timeZone: "Africa/Maputo", hour: "2-digit", minute: "2-digit" })}`}</span><Button variant="ghost" size="icon" title="Atualizar relatórios" aria-label="Atualizar relatórios" disabled={loading} onClick={() => void load()}><RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /></Button></div></div>
    {!window.valid && <p className="mt-4 text-sm text-destructive" role="alert">Selecione as datas; a data final deve ser igual ou posterior à inicial.</p>}
    {pdfError && <p className="mt-4 text-sm text-destructive" role="alert">O PDF não pôde ser preparado. Atualize os relatórios para tentar novamente.</p>}
    {error ? <div className="kr-empty"><p>Não foi possível carregar seus relatórios.</p><Button variant="outline" onClick={() => void load()}>Tentar novamente</Button></div> : loading ? <div className="flex justify-center py-24"><RefreshCw className="h-6 w-6 animate-spin text-primary" aria-label="Carregando relatórios" /></div> : <>
      <section className="kr-revenue" aria-label="Resumo da receita"><div><p className="text-xs text-muted-foreground">Receita total · aprovada</p><p className="kr-revenue-value mt-2" data-testid="report-revenue">{money(stats.revenue)}</p><Comparison value={comparison(stats.revenue, prior.revenue)} /><p className="kr-caption">{window.label} · horário de Moçambique</p></div><div><p className="text-xs text-muted-foreground">Volume de pagamentos · todos os estados</p><p className="mt-2 text-xl font-semibold" data-testid="report-volume">{money(stats.volume)}</p><p className="kr-caption">Reembolsos / chargebacks: {money(stats.refundedAmount)}</p></div><div className="kr-net"><p className="text-xs text-muted-foreground">Receita líquida</p><p className="mt-2 text-2xl font-semibold">—</p><p className="kr-caption">Taxas e custos ainda não definidos.</p></div></section>
      <div className="kr-metrics">{metrics.map((m, i) => <motion.div key={m.label} className="kr-metric" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .03 }}><div className="flex items-center justify-between gap-2"><span className="text-xs text-muted-foreground">{m.label}</span><m.icon className={`h-4 w-4 shrink-0 ${m.color}`} /></div><p className="kr-metric-value">{m.value}</p><Comparison value={m.comparison} /></motion.div>)}</div>
      <div className="kr-analysis-bar"><div className="kr-segment" role="group" aria-label="Indicador do gráfico">{([["revenue", "Receita"], ["volume", "Volume"], ["transactions", "Transações"]] as const).map(([key, label]) => <Button variant="ghost" key={key} aria-pressed={metric === key} className={metric === key ? "bg-background shadow-sm" : "text-muted-foreground"} onClick={() => setMetric(key)}>{label}</Button>)}</div><div className="kr-segment" role="group" aria-label="Agrupamento do gráfico">{([["day", "Diário"], ["week", "Semanal"], ["month", "Mensal"]] as const).map(([key, label]) => <Button variant="ghost" key={key} aria-pressed={interval === key} className={interval === key ? "bg-background shadow-sm" : "text-muted-foreground"} onClick={() => setInterval(key)}>{label}</Button>)}</div></div>
      <ReportCharts data={series} currency={selectedCurrency} metric={metric} hasData={filtered.length > 0} />
      <div className="kr-distributions"><section><h2>Métodos de pagamento</h2><p className="kr-caption">Distribuição por número de transações · receita aprovada por método</p>{channels.length ? channels.map((c, i) => <div className="kr-breakdown-row" key={c.name}><div className="flex flex-wrap justify-between items-center gap-2"><div><p className="text-sm font-medium">{c.name}</p><p className="kr-caption">{c.count} transações · {c.approved} aprovadas</p></div><div className="text-right"><p className="text-sm font-semibold">{money(c.amount)}</p><p className="kr-caption">{(c.count / stats.transactions * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%</p></div></div><div className="kr-track"><span className={chartColors[i % chartColors.length]} style={{ width: `${c.count / stats.transactions * 100}%` }} /></div></div>) : empty}</section>
        <section><h2>Estados dos pagamentos</h2><p className="kr-caption">Distribuição de todas as transações no período</p>{states.length ? states.map(([status, count]) => <div className="kr-breakdown-row" key={status}><div className="flex justify-between gap-2 text-xs"><span className={statusColor(status)}>{STATUS_NAMES[status] || status}</span><span className="font-medium">{count} · {(count / stats.transactions * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%</span></div><div className="kr-track"><span className={status === "approved" ? "bg-primary" : status === "pending" ? "bg-warning" : "bg-destructive"} style={{ width: `${count / stats.transactions * 100}%` }} /></div></div>) : empty}</section>
      </div>
      <div className="kr-distributions"><section><h2>Produtos com melhor desempenho</h2><p className="kr-caption">Receita de vendas aprovadas</p>{topProducts.length ? topProducts.map((p, i) => <div className="flex items-center gap-3 py-4 border-b border-border last:border-0" key={`${p.name}-${i}`}><span className="kr-rank">{i + 1}</span><div className="min-w-0 flex-1"><p className="text-xs font-medium truncate">{p.name}</p><p className="kr-caption">{p.count} vendas aprovadas</p></div><strong className="text-xs whitespace-nowrap">{money(p.amount)}</strong></div>) : empty}</section><section><h2>Fontes de tráfego</h2><p className="kr-caption">Origem das vendas aprovadas</p>{sources.length ? sources.map(([source, count]) => <div className="flex justify-between gap-3 py-4 border-b border-border last:border-0" key={source}><p className="text-xs font-medium break-all">{source}</p><span className="text-xs whitespace-nowrap text-muted-foreground">{count} vendas</span></div>) : empty}</section></div>
      <section className="kr-table-section"><div className="mb-4 flex flex-wrap justify-between items-center gap-3"><div><h2>Histórico de transações</h2><p className="kr-caption">{filtered.length} registros · {window.label} · {selectedCurrency}</p></div><Button variant="ghost" size="sm" disabled={!filtered.length} onClick={() => exportFile("csv")}><Download className="mr-2 h-4 w-4" />Exportar histórico</Button></div><div className="overflow-x-auto"><table className="kr-table"><thead><tr><th>Produto / comprador</th><th>Valor</th><th>Estado</th><th>Método</th><th>Origem</th><th>Data</th></tr></thead><tbody>{filtered.length ? filtered.slice(page * 25, (page + 1) * 25).map(s => <tr key={s.id}><td><p className="text-xs font-medium min-w-32">{s.products?.nome || "Produto"}</p><p className="kr-caption">{s.buyer_name || "—"}</p></td><td className="font-semibold whitespace-nowrap">{money(Number(s.valor))}</td><td><span className={`kr-status ${statusColor(s.status)}`}>{STATUS_NAMES[s.status] || s.status}</span></td><td className="whitespace-nowrap text-muted-foreground">{paymentName(s)}</td><td className="text-muted-foreground">{s.utm_source || "Direto"}</td><td className="whitespace-nowrap text-muted-foreground">{formatDateTimeMZ(s.created_at)}</td></tr>) : <tr><td colSpan={6}>{empty}</td></tr>}</tbody></table></div>{filtered.length > 25 && <div className="mt-4 flex justify-end items-center gap-3 text-xs text-muted-foreground"><span>{page + 1} / {Math.ceil(filtered.length / 25)}</span><Button variant="outline" size="icon" aria-label="Página anterior" disabled={page === 0} onClick={() => setPage(p => p - 1)}><ChevronLeft size={16} /></Button><Button variant="outline" size="icon" aria-label="Próxima página" disabled={(page + 1) * 25 >= filtered.length} onClick={() => setPage(p => p + 1)}><ChevronRight size={16} /></Button></div>}</section>
    </>}
  </div></MotionConfig></DashboardLayout>;
};
export default Reports;
