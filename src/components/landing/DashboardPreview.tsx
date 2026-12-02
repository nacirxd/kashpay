import { useState } from "react";
import {
  ArrowUpRight, Bell, BarChart3, CheckCircle2, ChevronDown, DollarSign,
  LayoutDashboard, Link2, LogOut, Menu, MessageSquare, Moon, Package,
  Settings, ShoppingCart, Wallet, ShoppingBag, TrendingUp, Eye, XCircle, Sun, X, CreditCard,
} from "lucide-react";
import kashpayLogo from "@/assets/kashpay-logo.png";
import { Button } from "@/components/ui/button";
import { formatMZN } from "@/lib/currency";
import { Link } from "react-router-dom";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const DEMO_NAME = "Nacir_xd";

// Números ilustrativos da demonstração: valores em meticais acima de 10 mil,
// apresentados com a mesma formatação usada no painel real.
export const demoMetrics = [
  { label: "Receita total", amount: 24800, kind: "currency" },
  { label: "Vendas aprovadas", amount: 42, kind: "count" },
  { label: "Saldo disponível", amount: 10240, kind: "currency" },
] as const;

const demoMetricValue = (metric: (typeof demoMetrics)[number]) =>
  metric.kind === "currency" ? formatMZN(metric.amount) : String(metric.amount);

const navItems = [
  { key: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { key: "produtos", icon: Package, label: "Produtos" },
  { key: "vendas", icon: ShoppingCart, label: "Vendas" },
  { key: "relatorios", icon: BarChart3, label: "Relatórios" },
  { key: "disparos", icon: MessageSquare, label: "Disparos SMS" },
  { key: "integracoes", icon: Link2, label: "Integrações" },
  { key: "financas", icon: DollarSign, label: "Finanças" },
  { key: "configuracoes", icon: Settings, label: "Configurações" },
];

const panels: Record<string, { heading: string; columns: [string, string]; rows: string[]; tag: string }> = {
  produtos: { heading: "Produtos", columns: ["Produto", "Estado"], rows: ["Curso digital", "E-book", "Mentoria"], tag: "Exemplo" },
  vendas: { heading: "Vendas", columns: ["Pagamento", "Estado"], rows: ["M-Pesa", "e-Mola", "M-Pesa"], tag: "Ilustrativo" },
  relatorios: { heading: "Relatórios", columns: ["Relatório", "Estado"], rows: ["Vendas por dia", "Receita por produto", "Taxa de aprovação"], tag: "Ilustrativo" },
  disparos: { heading: "Disparos SMS", columns: ["Modelo", "Estado"], rows: ["Compra aprovada", "Pedido pendente", "Aviso de saldo"], tag: "Exemplo" },
  integracoes: { heading: "Integrações", columns: ["Canal", "Estado"], rows: ["M-Pesa Vodacom", "e-Mola", "Webhook de pagamento"], tag: "Ilustrativo" },
  financas: { heading: "Finanças", columns: ["Movimentação", "Estado"], rows: ["Receita de vendas", "Saldo em liberação", "Levantamentos"], tag: "Ilustrativo" },
  configuracoes: { heading: "Configurações", columns: ["Definição", "Estado"], rows: ["Nome do negócio", "WhatsApp de contacto", "Tema do painel"], tag: "Exemplo" },
};

const revenueData = [
  { name: "26/11", value: 2100 }, { name: "27/11", value: 3200 },
  { name: "28/11", value: 2800 }, { name: "29/11", value: 4100 },
  { name: "30/11", value: 3500 }, { name: "01/12", value: 4300 },
  { name: "02/12", value: 4800 },
];
const trafficData = [
  { name: "Direto", value: 45 }, { name: "Instagram", value: 35 }, { name: "Facebook", value: 20 },
];
const overviewStats = [
  { label: "Receita total", value: demoMetricValue(demoMetrics[0]), icon: DollarSign, color: "text-primary" },
  { label: "Vendas", value: "42", icon: ShoppingBag, color: "text-chart-2" },
  { label: "Ticket médio", value: formatMZN(24800 / 42), icon: TrendingUp, color: "text-warning" },
  { label: "Conversão", value: "84.0%", icon: Eye, color: "text-chart-4" },
  { label: "Abandono", value: "16.0%", icon: XCircle, color: "text-destructive" },
];

const DashboardPreview = () => {
  const [view, setView] = useState("dashboard");
  const [period, setPeriod] = useState("Todas");
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const active = navItems.find(item => item.key === view) ?? navItems[0];
  const panel = panels[view];
  const shownRevenue = period === "Hoje" ? revenueData.slice(-1) : revenueData;

  return (
    <section className="kp-section kp-platform" id="painel">
      <div className="container px-5 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"><div className="max-w-2xl"><p className="kp-eyebrow">01 / A SUA CENTRAL DE NEGÓCIOS</p><h2 className="mt-4 font-semibold">Uma visão clara.<br />Um mundo de possibilidades.</h2></div><p className="max-w-xs text-muted-foreground text-sm leading-relaxed">Produtos, vendas e finanças. O que importa para o seu negócio, conectado num único lugar.</p></div>
        <div className={`kp-dashboard ${dark ? "kp-demo-dark" : ""}`} aria-label="Demonstração ilustrativa da plataforma">
          <div className="flex items-center justify-between border-b border-border px-4 sm:px-6 py-3 text-[11px] text-muted-foreground"><span className="flex gap-1.5" aria-hidden="true">{[1,2,3].map(n => <span key={n} className="h-2 w-2 rounded-full bg-border" />)}</span><span>kashpay.shop</span><span>{"\n"}</span></div>
          <div className="kp-demo-shell">
            {menuOpen && <div className="kp-demo-backdrop" onClick={() => setMenuOpen(false)} />}
            <aside className={`kp-demo-sidebar ${menuOpen ? "kp-demo-sidebar-open" : ""}`} aria-label="Menu da prévia">
              <div className="kp-demo-brand"><img src={kashpayLogo} className="h-8 w-8 rounded-lg" alt="" /><strong className="text-lg">KashPay</strong><Button variant="ghost" size="icon" className="kp-demo-close ml-auto" aria-label="Fechar menu da prévia" onClick={() => setMenuOpen(false)}><X className="h-4 w-4" /></Button></div>
              <nav className="p-4 space-y-1"><p className="px-3 pb-3 text-[10px] font-semibold uppercase text-muted-foreground">Seu negócio</p>{navItems.map(item => <Button key={item.key} variant="ghost" aria-pressed={view === item.key} onClick={() => { setView(item.key); setMenuOpen(false); }} className={`w-full justify-start h-10 text-sm gap-3 ${view === item.key ? "bg-sidebar-accent text-sidebar-primary" : "text-sidebar-foreground/70"}`}><item.icon className="h-4 w-4" />{item.label}</Button>)}</nav>
              <Button variant="ghost" className="mx-4 mb-4 mt-auto justify-start text-sm text-muted-foreground gap-3" asChild><Link to="/login"><LogOut className="h-4 w-4" />Sair</Link></Button>
            </aside>
            <div className="min-w-0 flex-1">
              <header className="kp-demo-header">
                <Button variant="ghost" size="icon" className="kp-demo-open shrink-0" aria-label="Abrir menu da prévia" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}><Menu className="h-5 w-5" /></Button>
                <span className="min-w-0 truncate text-sm font-semibold">Olá, {DEMO_NAME}</span>
                <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-3">
                  <span className="kp-demo-menu flex" title="Notificações"><Bell className="h-4 w-4" /></span>
                  <Button variant="ghost" size="icon" className="text-muted-foreground" aria-label={dark ? "Modo claro da prévia" : "Modo escuro da prévia"} onClick={() => setDark(!dark)}>{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</Button>
                  <span className="kp-demo-tier">🥉 Bronze <span className="font-normal opacity-70">MT 0 – 100k</span></span>
                  <span className="kp-demo-progress" aria-label="Progresso Bronze: 24,8%"><span /></span>
                  <Button size="icon" className="h-10 w-10 rounded-full font-bold text-xs" aria-label="Perfil da prévia" onClick={() => setView("configuracoes")}>NA</Button>
                </div>
              </header>
              <div className="kp-demo-content">
                <div className="flex flex-wrap justify-between items-start gap-4 mb-7"><div><h3 className="text-xl font-semibold">{panel ? panel.heading : "Visão geral"}</h3><p className="text-xs text-muted-foreground mt-1">Resultados e atividade do seu negócio</p></div><div className="flex flex-wrap gap-1 rounded-lg bg-muted/50 p-1" aria-label="Período da prévia">{["Todas", "Hoje", "7 dias", "30 dias", "Personalizado"].map(label => <Button key={label} variant="ghost" size="sm" aria-pressed={period === label} onClick={() => setPeriod(label)} className={`h-8 px-2 text-[10px] ${period === label ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"}`}>{label}</Button>)}</div></div>
                {view === "dashboard" ? <>
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6 mb-5"><div><p className="flex items-center gap-2 text-xs text-muted-foreground"><Wallet className="h-4 w-4 text-primary" />Saldo disponível</p><p className="mt-2 text-3xl font-semibold whitespace-nowrap">{demoMetricValue(demoMetrics[2])}</p><p className="mt-2 text-[10px] text-muted-foreground">Valores liberados para saque</p></div><div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" className="text-xs gap-2" onClick={() => setView("produtos")}><ShoppingBag className="h-3.5 w-3.5" />Criar produto</Button><Button size="sm" className="text-xs gap-2" onClick={() => setView("financas")}>Ver finanças<ArrowUpRight className="h-3.5 w-3.5" /></Button></div></div>
                  <div className="kp-demo-stats">{overviewStats.map(stat => <div key={stat.label} className="rounded-lg border border-border bg-card p-3 shadow-soft min-w-0"><div className="flex justify-between items-center gap-1 mb-3"><span className="text-[10px] font-medium text-muted-foreground">{stat.label}</span><span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-background ${stat.color}`}><stat.icon className="h-3.5 w-3.5" /></span></div><p className="kp-demo-stat-value font-semibold">{stat.value}</p></div>)}</div>
                  <div className="kp-demo-charts">
                    <div className="rounded-lg border border-border bg-card p-4 shadow-soft min-w-0"><h4 className="text-sm font-semibold">Receita por dia</h4><p className="text-[10px] text-muted-foreground mt-1 mb-5">Evolução das vendas aprovadas</p><ResponsiveContainer width="100%" height={215}><AreaChart data={shownRevenue} margin={{ top: 8, right: 5, left: -25, bottom: 0 }}><defs><linearGradient id="kp-revenue-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.25} /><stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} /><Tooltip formatter={(value: number) => [formatMZN(value), "Receita"]} wrapperClassName="kp-demo-tooltip" /><Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" fill="url(#kp-revenue-fill)" strokeWidth={2.5} dot={false} isAnimationActive={false} /></AreaChart></ResponsiveContainer></div>
                    <div className="rounded-lg border border-border bg-card p-4 shadow-soft min-w-0"><h4 className="text-sm font-semibold">Origem do tráfego</h4><p className="text-[10px] text-muted-foreground mt-1">UTM Source</p><ResponsiveContainer width="100%" height={170}><PieChart><Pie data={trafficData} dataKey="value" nameKey="name" innerRadius={44} outerRadius={64} paddingAngle={3} isAnimationActive={false}>{trafficData.map((item, i) => <Cell key={item.name} fill={`hsl(var(--chart-${i + 1}))`} />)}</Pie><Tooltip wrapperClassName="kp-demo-tooltip" /></PieChart></ResponsiveContainer><div className="space-y-2">{trafficData.map((item, i) => <div key={item.name} className="flex justify-between text-[10px] text-muted-foreground"><span className="flex items-center gap-2"><svg width="7" height="7" aria-hidden="true"><circle cx="3.5" cy="3.5" r="3.5" fill={`hsl(var(--chart-${i + 1}))`} /></svg>{item.name}</span><span>{item.value}%</span></div>)}</div></div>
                  </div>
                  <div className="kp-demo-bottom-grid">
                    <div className="rounded-lg border border-border bg-card p-4 shadow-soft"><h4 className="flex items-center gap-2 text-sm font-semibold"><CreditCard className="h-4 w-4 text-primary" />Canais de Pagamento</h4><p className="text-[10px] text-muted-foreground mt-1 mb-4">Distribuição do volume transacionado por método.</p>{[{ name: "M-Pesa", total: 17360, count: 29, percent: 70, className: "bg-chart-5" }, { name: "e-Mola", total: 7440, count: 13, percent: 30, className: "bg-chart-3" }].map(method => <div key={method.name} className="mt-4"><div className="flex justify-between items-center gap-2 text-xs"><div><p className="font-semibold">{method.name}</p><p className="text-[9px] text-muted-foreground mt-1">{method.count} transacções</p></div><span className="font-semibold whitespace-nowrap">{formatMZN(method.total)} <span className="text-primary text-[10px]">{method.percent}%</span></span></div><div className="h-1.5 rounded-full bg-muted mt-2 overflow-hidden"><div className={`h-full rounded-full ${method.className} ${method.percent === 70 ? "w-[70%]" : "w-[30%]"}`} /></div></div>)}</div>
                    <div className="rounded-lg border border-border bg-card p-4 shadow-soft"><h4 className="text-sm font-semibold">Resumo Financeiro</h4><p className="text-[10px] text-muted-foreground mt-1 mb-4">Análise de receitas realizadas</p>{[{ label: "Receita Total", value: formatMZN(24800) }, { label: "Receita Directa", value: formatMZN(24800) }, { label: "Comissões Pagas", value: formatMZN(0) }].map(row => <div key={row.label} className="flex justify-between gap-2 border-b border-border/40 py-2.5 text-[11px]"><span className="text-muted-foreground">{row.label}:</span><span className="font-semibold whitespace-nowrap">{row.value}</span></div>)}<div className="flex justify-between items-center gap-2 mt-3 p-3 rounded-lg border border-primary/30 bg-primary/5 text-xs"><span className="flex items-center gap-2"><Wallet className="h-4 w-4 text-primary" />Receita Líquida</span><strong className="whitespace-nowrap">{formatMZN(24800)}</strong></div></div>
                  </div>
                </> : panel && <div className="py-4"><div className="flex items-center justify-between border-b border-border pb-4 text-xs text-muted-foreground"><span>{panel.columns[0]}</span><span>{panel.columns[1]}</span></div>{panel.rows.map((label,i)=><div key={`${label}-${i}`} className="flex justify-between gap-3 items-center py-5 border-b border-border text-sm"><span className="flex items-center gap-3"><span className="kp-demo-icon"><active.icon className="h-4 w-4" /></span>{label}</span><span className="text-primary text-xs flex items-center gap-1"><CheckCircle2 className="h-3 w-3" />{panel.tag}</span></div>)}</div>}
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 mt-8"><p className="text-sm text-muted-foreground flex items-center gap-2"><BarChart3 className="h-4 w-4 text-primary" />Menos dispersão. Mais controle.</p><Button variant="ghost" className="text-primary gap-2" asChild><Link to="/login">Entrar no meu painel <ArrowUpRight className="h-4 w-4" /></Link></Button></div>
      </div>
    </section>
  );
};
export default DashboardPreview;
