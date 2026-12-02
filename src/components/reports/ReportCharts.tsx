import { useId } from "react";
import { useReducedMotion } from "framer-motion";
import { AreaChart, Area, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { BarChart3 } from "lucide-react";
import { reportMoney, type reportSeries } from "@/lib/reportAnalytics";

type Series = ReturnType<typeof reportSeries>;
function ReportTooltip({ active, payload, label, currency, monetary }: { active?: boolean; payload?: { name?: string; value?: number | string; color?: string }[]; label?: string; currency: string; monetary: boolean }) {
  if (!active || !payload?.length) return null;
  return <div className="kr-tooltip"><p className="mb-2 text-muted-foreground">{label}</p>{payload.map(p => <div className="mt-1 flex justify-between gap-4" key={p.name}><span>{p.name}</span><strong>{monetary ? reportMoney(Number(p.value ?? 0), currency) : p.value}</strong></div>)}</div>;
}
export function ReportCharts({ data, currency, metric, hasData }: { data: Series; currency: string; metric: "revenue" | "volume" | "transactions"; hasData: boolean }) {
  const id = useId().replace(/:/g, "");
  const reduced = useReducedMotion();
  const ticks = { fill: "hsl(var(--muted-foreground))", fontSize: 10 };
  const monetary = metric !== "transactions";
  const metricLabels = { revenue: "Receita aprovada", volume: "Volume de pagamentos", transactions: "Transações" };
  const empty = <div className="kr-empty"><BarChart3 className="h-7 w-7 text-muted-foreground/60" /><p>Nenhuma transação neste período.</p></div>;
  return <div className="kr-chart-grid">
    <section className="kr-chart-panel"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2>{metricLabels[metric]}</h2><p className="kr-caption">{monetary ? `Valores em ${currency}` : "Todos os estados de pagamento"}</p></div><span className="kr-chart-key"><i className="bg-primary" />{metricLabels[metric]}</span></div>
      <div className="kr-chart">{hasData ? <ResponsiveContainer width="100%" height="100%"><AreaChart data={data} margin={{ top: 12, right: 8, bottom: 0, left: 0 }}>
        <defs><linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={.2} /><stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} /></linearGradient></defs>
        <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeDasharray="3 5" />
        <XAxis dataKey="label" axisLine={false} tickLine={false} tick={ticks} minTickGap={45} />
        <YAxis width={44} axisLine={false} tickLine={false} tick={ticks} allowDecimals={monetary} tickFormatter={v => v >= 1000 ? `${Number((v / 1000).toFixed(1))}k` : `${v}`} />
        <Tooltip content={<ReportTooltip currency={currency} monetary={monetary} />} />
        <Area type="monotone" dataKey={metric} name={metricLabels[metric]} stroke="hsl(var(--primary))" strokeWidth={2.5} fill={`url(#${id}-fill)`} isAnimationActive={!reduced} />
      </AreaChart></ResponsiveContainer> : empty}</div>
    </section>
    <section className="kr-chart-panel"><h2>Resultado dos pagamentos</h2><p className="kr-caption">Aprovados e falhados por período</p><div className="mt-4 flex flex-wrap gap-4"><span className="kr-chart-key"><i className="bg-chart-2" />Aprovados</span><span className="kr-chart-key"><i className="bg-destructive" />Falhados</span></div>
      <div className="kr-chart kr-chart-secondary">{hasData ? <ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{ top: 12, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeDasharray="3 5" />
        <XAxis dataKey="label" axisLine={false} tickLine={false} tick={ticks} minTickGap={45} />
        <YAxis width={28} axisLine={false} tickLine={false} tick={ticks} allowDecimals={false} />
        <Tooltip content={<ReportTooltip currency={currency} monetary={false} />} cursor={false} />
        <Bar dataKey="approved" name="Aprovados" fill="hsl(var(--chart-2))" radius={[3, 3, 0, 0]} maxBarSize={18} isAnimationActive={!reduced} />
        <Bar dataKey="failed" name="Falhados" fill="hsl(var(--destructive))" radius={[3, 3, 0, 0]} maxBarSize={18} isAnimationActive={!reduced} />
      </BarChart></ResponsiveContainer> : empty}</div>
    </section>
  </div>;
}