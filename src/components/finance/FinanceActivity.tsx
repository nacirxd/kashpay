import { useMemo, useId } from "react";
import { AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { ArrowDownLeft, ArrowUpRight, Receipt, RotateCcw } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { formatMZN } from "@/lib/currency";
import { formatDateMZ } from "@/lib/timezone";

export interface FinanceSale {
  id: string; status: string; valor: number | string; created_at: string;
  products?: { nome?: string } | null; utm_source?: string | null;
}
export interface FinanceWithdrawal {
  id: string; status: string; valor: number | string; created_at: string; metodo: string; conta: string;
}

const labels: Record<string, string> = {
  approved: "Aprovado", pending: "Pendente", refunded: "Reembolsado", chargeback: "Chargeback",
  pendente: "Pendente", aprovado: "Aprovado", pago: "Pago", rejeitado: "Rejeitado",
};
const color = (status: string) => ["approved", "aprovado", "pago"].includes(status) ? "text-primary" : ["pending", "pendente"].includes(status) ? "text-warning" : "text-destructive";

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: { value?: number | string; name?: string }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return <div className="kf-chart-tooltip"><p className="mb-2 text-muted-foreground">{label}</p>{payload.map(p => <p className="mt-1" key={p.name}>{p.name}: <strong>{formatMZN(Number(p.value ?? 0))}</strong></p>)}</div>;
}

export function FinanceCharts({ sales, available, held, refunded }: { sales: FinanceSale[]; available: number; held: number; refunded: number }) {
  const id = useId().replace(/:/g, "");
  const reducedMotion = useReducedMotion();
  const data = useMemo(() => {
    const buckets = new Map<string, { day: string; name: string; revenue: number; refunds: number }>();
    for (const sale of sales) {
      if (!["approved", "refunded", "chargeback"].includes(sale.status)) continue;
      const date = new Date(sale.created_at);
      const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Maputo", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
      const bucket = buckets.get(day) ?? { day, name: formatDateMZ(sale.created_at), revenue: 0, refunds: 0 };
      if (sale.status === "approved") bucket.revenue += Number(sale.valor);
      else bucket.refunds += Number(sale.valor);
      buckets.set(day, bucket);
    }
    return [...buckets.values()].sort((a, b) => a.day.localeCompare(b.day));
  }, [sales]);
  const distribution = [
    { label: "Saldo disponível", value: available, color: "bg-primary" },
    { label: "Em processamento / a liberar", value: held, color: "bg-chart-2" },
    { label: "Reembolsos e chargebacks", value: refunded, color: "bg-destructive" },
  ];
  const maximum = Math.max(1, ...distribution.map(row => Math.max(0, row.value)));
  return <section className="kf-charts" aria-label="Visão financeira">
    <div className="min-w-0"><div className="flex flex-wrap justify-between gap-2"><div><h2 className="text-base font-semibold">Evolução do faturamento</h2><p className="mt-1 text-xs text-muted-foreground">Vendas aprovadas e reembolsos no período.</p></div><div className="flex items-center gap-3 text-[10px] text-muted-foreground"><span className="flex items-center gap-1"><i className="h-1.5 w-1.5 rounded-full bg-primary" />Aprovadas</span><span className="flex items-center gap-1"><i className="h-1.5 w-1.5 rounded-full bg-destructive" />Reembolsos</span></div></div>
      <div className="kf-chart">{data.length ? <ResponsiveContainer width="100%" height="100%"><AreaChart data={data} margin={{ top: 12, right: 8, bottom: 0, left: 0 }}>
        <defs><linearGradient id={`${id}-revenue`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={.2} /><stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} /></linearGradient></defs>
        <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeDasharray="3 5" />
        <XAxis dataKey="name" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }} axisLine={false} tickLine={false} minTickGap={50} />
        <YAxis width={48} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => v >= 1000 ? `${Number((v / 1000).toFixed(1))}k` : `${v}`} />
        <Tooltip content={<ChartTooltip />} />
        <Area type="monotone" dataKey="revenue" name="Aprovadas" stroke="hsl(var(--primary))" strokeWidth={2.5} fill={`url(#${id}-revenue)`} isAnimationActive={!reducedMotion} dot={data.length === 1} />
        <Area type="monotone" dataKey="refunds" name="Reembolsos" stroke="hsl(var(--destructive))" strokeWidth={1.5} fill="none" isAnimationActive={!reducedMotion} />
      </AreaChart></ResponsiveContainer> : <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground"><Receipt size={24} /><p className="text-xs">Nenhuma venda aprovada neste período.</p></div>}</div>
    </div>
    <div><h2 className="text-base font-semibold">Distribuição do saldo</h2><p className="mt-1 text-xs text-muted-foreground">Posição atual · todos os períodos</p><div className="mt-8 space-y-6">{distribution.map(row => <div key={row.label}><div className="flex flex-wrap justify-between gap-2 text-xs"><span className="text-muted-foreground">{row.label}</span><strong>{formatMZN(row.value)}</strong></div><div className="mt-2 h-1.5 rounded-full bg-border overflow-hidden"><div className={`h-full rounded-full ${row.color}`} style={{ width: `${Math.max(0, row.value) / maximum * 100}%` }} /></div></div>)}</div><p className="mt-6 border-t border-border pt-4 text-[11px] leading-relaxed text-muted-foreground">Vendas aprovadas são liberadas após 7 dias. Saques pendentes e concluídos já são descontados do saldo disponível.</p></div>
  </section>;
}

export function FinanceMovements({ sales, withdrawals }: { sales: FinanceSale[]; withdrawals: FinanceWithdrawal[] }) {
  const rows = useMemo(() => [
    ...sales.map(s => ({ id: `sale-${s.id}`, date: s.created_at, title: s.products?.nome || "Venda", value: Number(s.valor), status: s.status, type: ["refunded", "chargeback"].includes(s.status) ? "Reembolso" : "Entrada", detail: s.utm_source || "—" })),
    ...withdrawals.map(w => ({ id: `withdraw-${w.id}`, date: w.created_at, title: "Saque", value: Number(w.valor), status: w.status, type: "Saída", detail: w.metodo === "mpesa" ? "M-Pesa" : w.metodo === "emola" ? "e-Mola" : "Banco" })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()), [sales, withdrawals]);
  return <section className="kf-section kf-movements"><div className="mb-5 flex items-center justify-between gap-2"><div><h2>Movimentações</h2><p className="mt-1 text-xs text-muted-foreground">Entradas, saídas e reembolsos do período.</p></div><span className="text-xs text-muted-foreground">{rows.length} registros</span></div><div className="overflow-x-auto"><table className="kf-table"><thead><tr><th>Movimentação</th><th>Tipo</th><th>Valor</th><th>Estado</th><th>Origem / método</th><th>Data</th></tr></thead><tbody>{rows.length ? rows.map(row => {
    const Icon = row.type === "Entrada" ? ArrowDownLeft : row.type === "Reembolso" ? RotateCcw : ArrowUpRight;
    return <tr key={row.id}><td><span className="flex min-w-32 items-center gap-2 font-medium"><Icon size={14} className={row.type === "Entrada" ? "text-primary" : "text-muted-foreground"} />{row.title}</span></td><td className="text-muted-foreground">{row.type}</td><td className="whitespace-nowrap font-semibold">{formatMZN(row.value)}</td><td><span className={`kf-status ${color(row.status)}`}>{labels[row.status] || row.status}</span></td><td className="text-muted-foreground">{row.detail}</td><td className="whitespace-nowrap text-muted-foreground">{formatDateMZ(row.date)}</td></tr>;
  }) : <tr><td colSpan={6} className="py-10 text-center text-muted-foreground">Nenhuma movimentação neste período.</td></tr>}</tbody></table></div></section>;
}