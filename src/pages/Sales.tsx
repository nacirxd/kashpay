import { useEffect, useState, useMemo, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { formatCurrency } from "@/lib/currency";
import { exportCSV, exportPDF } from "@/lib/exportReports";
import { ShoppingCart, Download, FileText, Eye, Phone, Mail, User, CreditCard, Calendar, Package, Hash, Search, SlidersHorizontal, RefreshCw, ChevronLeft, ChevronRight, CheckCircle2, Clock, DollarSign, Loader2, X } from "lucide-react";
import { formatDateMZ, formatDateTimeMZ } from "@/lib/timezone";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { REPORT_RANGES, reportWindow, reportStats, saleCurrency, paymentName, type ReportRange } from "@/lib/reportAnalytics";
import { DEFAULT_SALES_FILTERS, filterSales, type SellerSale, type SalesFilters } from "@/lib/salesFilters";
import { toast } from "sonner";
import "@/components/dashboard/sales.css";

const statusLabels: Record<string, string> = { approved: "Aprovada", pending: "Pendente", refunded: "Reembolsada", chargeback: "Chargeback", failed: "Falhou", rejected: "Rejeitada", cancelled: "Cancelada", canceled: "Cancelada", expired: "Expirada", error: "Erro" };
const statusColors: Record<string, string> = { approved: "bg-accent text-accent-foreground", pending: "bg-warning/10 text-warning", refunded: "bg-chart-2/10 text-chart-2", chargeback: "bg-destructive/10 text-destructive" };
const PAGE_SIZE = 20;

const Sales = () => {
  const { user } = useAuth();
  const [sales, setSales] = useState<SellerSale[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [filters, setFilters] = useState<SalesFilters>({ ...DEFAULT_SALES_FILTERS });
  const [showFilters, setShowFilters] = useState(false);
  const [selectedSale, setSelectedSale] = useState<SellerSale | null>(null);
  const [page, setPage] = useState(1);
  const [now, setNow] = useState(Date.now());

  const load = useCallback(async () => {
    if (!user) return;
    setRefreshing(true);
    try {
      const rows: SellerSale[] = [];
      for (let offset = 0; ; offset += 1000) {
        const { data, error } = await supabase.from("sales").select("*, products!sales_product_id_fkey(nome, currency)").eq("user_id", user.id).order("created_at", { ascending: false }).order("id", { ascending: false }).range(offset, offset + 999);
        if (error) throw error;
        rows.push(...(data || []));
        if (!data || data.length < 1000) break;
      }
      setSales(rows); setNow(Date.now()); setLoadError(false);
    } catch { setLoadError(true); toast.error("Não foi possível carregar as vendas. Tente novamente."); }
    finally { setLoading(false); setRefreshing(false); }
  }, [user]);
  useEffect(() => { load(); }, [load]);
  const updateFilter = <K extends keyof SalesFilters>(key: K, value: SalesFilters[K]) => { setFilters(previous => ({ ...previous, [key]: value })); setPage(1); };
  const window = useMemo(() => reportWindow(filters.range, now, filters.from, filters.to), [filters.range, filters.from, filters.to, now]);
  const base = useMemo(() => filterSales(sales, { ...filters, status: "all" }, now), [sales, filters, now]);
  const filtered = useMemo(() => filterSales(sales, filters, now), [sales, filters, now]);
  const stats = useMemo(() => reportStats(filtered), [filtered]);
  const currencies = useMemo(() => [...new Set(filtered.map(saleCurrency))].sort(), [filtered]);
  const revenue = currencies.length ? currencies.map(currency => ({ currency, amount: filtered.filter(sale => sale.status === "approved" && saleCurrency(sale) === currency).reduce((sum, sale) => sum + Number(sale.valor), 0) })) : [{ currency: filters.currency === "all" ? "MZN" : filters.currency, amount: 0 }];
  const products = useMemo(() => [...new Map(sales.filter(sale => sale.product_id).map(sale => [sale.product_id, { id: sale.product_id || "", name: sale.products?.nome || "Produto" }])).values()], [sales]);
  const methods = useMemo(() => [...new Map(sales.map(sale => [sale.payment_method || sale.gateway || "unknown", paymentName(sale)])).entries()], [sales]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages);
  const displayed = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const hasFilters = Object.entries(filters).some(([key, value]) => value !== DEFAULT_SALES_FILTERS[key as keyof SalesFilters]);
  const reset = () => { setFilters({ ...DEFAULT_SALES_FILTERS }); setPage(1); };

  return (
    <DashboardLayout>
      <div className="kp-sales">
        <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div><p className="mb-2 text-xs font-semibold uppercase text-primary">Seu negócio</p><h1 className="text-3xl font-semibold">Vendas</h1><p className="mt-2 text-sm text-muted-foreground">Cada venda, todos os detalhes.</p></div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="icon" title="Atualizar vendas" aria-label="Atualizar vendas" onClick={load} disabled={refreshing}><RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} /></Button>
            <Button variant="outline" title="Imprimir / salvar PDF" disabled={loading || !filtered.length || currencies.length > 1} onClick={() => exportPDF(filtered, { receita: stats.revenue, vendas: stats.approved, ticket: stats.ticket, conversao: stats.approvalRate, abandono: 100 - stats.approvalRate }, window.label)} className="gap-2"><FileText className="h-4 w-4" />PDF</Button>
            <Button disabled={loading || !filtered.length || !window.valid} onClick={() => { exportCSV(filtered, "filtradas").catch(() => toast.error("Não foi possível baixar o CSV.")); }} className="gap-2"><Download className="h-4 w-4" />Baixar CSV</Button>
          </div>
        </header>
        <section className="sales-summary" aria-label="Resumo das vendas filtradas">
          {[
            { label: "Receita aprovada", icon: DollarSign, value: <>{revenue.map(total => <span key={total.currency} className="block">{formatCurrency(total.amount, total.currency)}</span>)}</>, foot: "Somente vendas aprovadas", color: "text-primary" },
            { label: "Transações", icon: ShoppingCart, value: filtered.length.toLocaleString("pt-BR"), foot: "No período selecionado", color: "text-chart-2" },
            { label: "Vendas aprovadas", icon: CheckCircle2, value: stats.approved.toLocaleString("pt-BR"), foot: `${stats.approvalRate.toFixed(1)}% de aprovação`, color: "text-primary" },
            { label: "Pendentes", icon: Clock, value: stats.pending.toLocaleString("pt-BR"), foot: "Aguardando pagamento", color: "text-warning" },
          ].map(metric => <div key={metric.label} className="sales-summary-item"><p className="flex items-center gap-2 text-xs text-muted-foreground"><metric.icon className={`h-4 w-4 ${metric.color}`} />{metric.label}</p><div className="mt-3 break-words text-xl font-semibold sm:text-2xl">{loading ? "—" : metric.value}</div><p className="mt-2 text-xs text-muted-foreground">{metric.foot}</p></div>)}
        </section>
        <div className="sales-toolbar">
          <div className="relative min-w-0 flex-1 basis-64"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input aria-label="Pesquisar vendas" placeholder="Buscar cliente, produto ou ID…" value={filters.query} onChange={e => updateFilter("query", e.target.value)} className="h-10 bg-card pl-10 pr-9" />{filters.query && <Button variant="ghost" size="icon" aria-label="Limpar pesquisa" className="absolute right-0 top-0" onClick={() => updateFilter("query", "")}><X className="h-4 w-4" /></Button>}</div>
          <Select value={filters.range} onValueChange={value => updateFilter("range", value as ReportRange)}><SelectTrigger aria-label="Período das vendas" className="h-10 w-full bg-card sm:w-48"><Calendar className="mr-2 h-4 w-4 text-muted-foreground" /><SelectValue /></SelectTrigger><SelectContent>{REPORT_RANGES.map(range => <SelectItem key={range.key} value={range.key}>{range.label}</SelectItem>)}</SelectContent></Select>
          <Button variant={showFilters ? "secondary" : "outline"} aria-expanded={showFilters} aria-controls="sales-advanced-filters" onClick={() => setShowFilters(value => !value)} className="gap-2"><SlidersHorizontal className="h-4 w-4" />Filtros</Button>
          {hasFilters && <Button variant="ghost" size="sm" onClick={reset} className="gap-2 text-muted-foreground"><X className="h-3 w-3" />Limpar filtros</Button>}
        </div>
        {filters.range === "custom" && <div className="mb-5 flex flex-wrap gap-4"><div className="space-y-2"><Label htmlFor="sales-from">Data inicial</Label><Input id="sales-from" type="date" value={filters.from} onChange={e => updateFilter("from", e.target.value)} /></div><div className="space-y-2"><Label htmlFor="sales-to">Data final</Label><Input id="sales-to" type="date" value={filters.to} onChange={e => updateFilter("to", e.target.value)} /></div>{!window.valid && <p role="alert" className="w-full text-sm text-destructive">Selecione uma data final igual ou posterior à inicial.</p>}</div>}
        {showFilters && <div id="sales-advanced-filters" className="sales-filters">
          <div className="space-y-2"><Label>Produto</Label><Select value={filters.product} onValueChange={value => updateFilter("product", value)}><SelectTrigger aria-label="Filtrar produto"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Todos os produtos</SelectItem>{products.map(product => <SelectItem key={product.id} value={product.id}>{product.name}</SelectItem>)}</SelectContent></Select></div>
          <div className="space-y-2"><Label>Pagamento</Label><Select value={filters.method} onValueChange={value => updateFilter("method", value)}><SelectTrigger aria-label="Filtrar pagamento"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Todos os métodos</SelectItem>{methods.map(([key, name]) => <SelectItem key={key} value={key}>{name}</SelectItem>)}</SelectContent></Select></div>
          <div className="space-y-2"><Label>Moeda</Label><Select value={filters.currency} onValueChange={value => updateFilter("currency", value)}><SelectTrigger aria-label="Filtrar moeda"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Todas as moedas</SelectItem><SelectItem value="MZN">Metical · MZN</SelectItem><SelectItem value="AOA">Kwanza · AOA</SelectItem></SelectContent></Select></div>
          <div className="space-y-2"><Label>Estado</Label><Select value={filters.status} onValueChange={value => updateFilter("status", value)}><SelectTrigger aria-label="Filtrar estado"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Todos os estados</SelectItem>{[...new Set(["approved", "pending", "refunded", "chargeback", ...sales.map(sale => sale.status)])].map(status => <SelectItem key={status} value={status}>{statusLabels[status] || status}</SelectItem>)}</SelectContent></Select></div>
        </div>}
        <div className="sales-tabs" role="group" aria-label="Estado das vendas">{[{ id: "all", label: "Todas" }, { id: "approved", label: "Aprovadas" }, { id: "pending", label: "Pendentes" }, { id: "refunded", label: "Reembolsadas" }].map(tab => <Button key={tab.id} variant="ghost" aria-pressed={filters.status === tab.id} className="sales-tab" onClick={() => updateFilter("status", tab.id)}>{tab.label}<span className="text-xs text-muted-foreground">{base.filter(sale => tab.id === "all" || sale.status === tab.id).length}</span></Button>)}</div>
        <div className="flex flex-wrap items-center justify-between gap-2 py-4"><p className="text-xs text-muted-foreground">{filtered.length} {filtered.length === 1 ? "venda encontrada" : "vendas encontradas"}</p><p className="text-xs text-muted-foreground">{window.label}</p></div>
        {loading ? <div className="flex justify-center py-20"><Loader2 aria-label="Carregando vendas" className="h-7 w-7 animate-spin text-primary" /></div> : loadError ? <div className="py-14 text-center"><p className="text-sm text-muted-foreground">Não foi possível atualizar as vendas.</p><Button variant="outline" className="mt-4" onClick={load}>Tentar novamente</Button></div> : <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="overflow-x-auto"><table className="sales-table"><thead><tr><th>Cliente</th><th>Produto</th><th>Pagamento</th><th>Valor</th><th>Estado</th><th>Data</th><th><span className="sr-only">Detalhes</span></th></tr></thead><tbody>
            {!displayed.length ? <tr><td colSpan={7}><div className="py-12 text-center"><ShoppingCart className="mx-auto mb-4 h-8 w-8 text-muted-foreground/50" /><p className="font-medium">Nenhuma venda encontrada</p><p className="mt-2 text-sm text-muted-foreground">{hasFilters ? "Nenhuma venda corresponde aos filtros selecionados." : "Suas vendas aparecerão aqui."}</p>{hasFilters && <Button variant="ghost" className="mt-3 text-primary" onClick={reset}>Limpar filtros</Button>}</div></td></tr> : displayed.map(sale => <tr key={sale.id}>
              <td><div className="flex items-center gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">{(sale.buyer_name || "C").slice(0, 2).toUpperCase()}</span><div className="min-w-0 max-w-56"><p className="truncate font-medium">{sale.buyer_name || "Cliente"}</p><p className="mt-1 truncate text-xs text-muted-foreground">{sale.buyer_email || sale.buyer_whatsapp || "—"}</p></div></div></td>
              <td><p className="max-w-52 truncate font-medium">{sale.products?.nome || "Produto"}</p><p className="mt-1 font-mono text-[10px] text-muted-foreground">#{sale.id.slice(0, 8)}</p></td>
              <td className="whitespace-nowrap text-muted-foreground">{paymentName(sale)}</td><td className="whitespace-nowrap font-semibold">{formatCurrency(Number(sale.valor), saleCurrency(sale))}</td>
              <td><span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium ${statusColors[sale.status] || "bg-muted text-muted-foreground"}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{statusLabels[sale.status] || sale.status}</span></td>
              <td className="whitespace-nowrap text-muted-foreground">{formatDateMZ(sale.created_at)}<p className="mt-1 text-[10px]">{new Date(sale.created_at).toLocaleTimeString("pt-BR", { timeZone: "Africa/Maputo", hour: "2-digit", minute: "2-digit" })}</p></td>
              <td><Button variant="ghost" size="icon" title="Ver detalhes" aria-label={`Ver detalhes da venda ${sale.id.slice(0, 8)}`} onClick={() => setSelectedSale(sale)}><Eye className="h-4 w-4" /></Button></td>
            </tr>)}
          </tbody></table></div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3"><p className="text-xs text-muted-foreground">{filtered.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} de {filtered.length}</p><div className="flex items-center gap-2"><Button variant="outline" size="icon" aria-label="Página anterior" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}><ChevronLeft className="h-4 w-4" /></Button><span className="text-xs text-muted-foreground">{currentPage} / {pages}</span><Button variant="outline" size="icon" aria-label="Próxima página" disabled={currentPage >= pages} onClick={() => setPage(currentPage + 1)}><ChevronRight className="h-4 w-4" /></Button></div></div>
        </div>}
      </div>

      {/* Detail Sheet */}
      <Sheet open={!!selectedSale} onOpenChange={(open) => !open && setSelectedSale(null)}>
        <SheetContent className="fintech-theme overflow-y-auto border-border bg-card text-foreground">
          <SheetHeader>
            <SheetTitle>Detalhes da venda</SheetTitle>
          </SheetHeader>

          {selectedSale && (
            <div className="mt-6 space-y-5">
              {/* Status badge */}
              <div className="flex justify-center">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${statusColors[selectedSale.status] || ""}`}>
                  {statusLabels[selectedSale.status] || selectedSale.status}
                </span>
              </div>

              {/* Client info */}
              <div className="rounded-lg border border-border/50 bg-muted/30 p-4 space-y-3">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Cliente</h3>
                <DetailRow icon={User} label="Nome" value={selectedSale.buyer_name} />
                <DetailRow icon={Mail} label="Email" value={selectedSale.buyer_email} />
                <DetailRow icon={Phone} label="WhatsApp" value={selectedSale.buyer_whatsapp} />
              </div>

              {/* Product info */}
              <div className="rounded-lg border border-border/50 bg-muted/30 p-4 space-y-3">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Produto</h3>
                <DetailRow icon={Package} label="Produto" value={(selectedSale.products as any)?.nome} />
                <DetailRow icon={Hash} label="Valor" value={formatCurrency(Number(selectedSale.valor), (selectedSale.products as any)?.currency)} highlight />
              </div>

              {/* Payment info */}
              <div className="rounded-lg border border-border/50 bg-muted/30 p-4 space-y-3">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Pagamento</h3>
                <DetailRow icon={CreditCard} label="Método" value={paymentName(selectedSale)} />
                <DetailRow icon={Phone} label="Nº pagamento" value={selectedSale.payment_phone} />
              </div>

              {/* Date & UTMs */}
              <div className="rounded-lg border border-border/50 bg-muted/30 p-4 space-y-3">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Rastreamento</h3>
                <DetailRow icon={Calendar} label="Data / Hora" value={formatDateTimeMZ(selectedSale.created_at)} />
                {selectedSale.utm_source && <DetailRow label="UTM Source" value={selectedSale.utm_source} />}
                {selectedSale.utm_medium && <DetailRow label="UTM Medium" value={selectedSale.utm_medium} />}
                {selectedSale.utm_campaign && <DetailRow label="UTM Campaign" value={selectedSale.utm_campaign} />}
                {selectedSale.utm_content && <DetailRow label="UTM Content" value={selectedSale.utm_content} />}
              </div>

              {/* Sale ID */}
              <p className="text-xs text-muted-foreground/50 text-center font-mono break-all">
                ID: {selectedSale.id}
              </p>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </DashboardLayout>
  );
};

const DetailRow = ({ icon: Icon, label, value, highlight }: { icon?: any; label: string; value?: string | null; highlight?: boolean }) => (
  <div className="flex items-center justify-between gap-2">
    <div className="flex items-center gap-2 text-muted-foreground">
      {Icon && <Icon className="h-3.5 w-3.5" />}
      <span className="text-xs">{label}</span>
    </div>
    <span className={`text-sm font-medium truncate max-w-[180px] ${highlight ? "text-primary" : ""}`}>
      {value || "-"}
    </span>
  </div>
);

export default Sales;
