import { useState } from "react";
import {
  ArrowUpRight, Bell, BarChart3, CheckCircle2, ChevronDown, DollarSign,
  LayoutDashboard, Link2, LogOut, Menu, MessageSquare, Moon, Package,
  Settings, ShoppingCart, Wallet,
} from "lucide-react";
import kashpayLogo from "@/assets/kashpay-logo.png";
import { Button } from "@/components/ui/button";
import { formatMZN } from "@/lib/currency";
import { Link } from "react-router-dom";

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

const DashboardPreview = () => {
  const [view, setView] = useState("dashboard");
  const active = navItems.find(item => item.key === view) ?? navItems[0];
  const panel = panels[view];

  return (
    <section className="kp-section kp-platform" id="painel">
      <div className="container px-5 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"><div className="max-w-2xl"><p className="kp-eyebrow">01 / A SUA CENTRAL DE NEGÓCIOS</p><h2 className="mt-4 font-semibold">Uma visão clara.<br />Um mundo de possibilidades.</h2></div><p className="max-w-xs text-muted-foreground text-sm leading-relaxed">Produtos, vendas e finanças. O que importa para o seu negócio, conectado num único lugar.</p></div>
        <div className="kp-dashboard" aria-label="Demonstração ilustrativa da plataforma">
          <div className="flex items-center justify-between border-b border-border px-4 sm:px-6 py-3 text-[11px] text-muted-foreground"><span className="flex gap-1.5" aria-hidden="true">{[1,2,3].map(n => <span key={n} className="h-2 w-2 rounded-full bg-border" />)}</span><span>kashpay.shop</span><span>Demonstração</span></div>

          <header className="kp-demo-header">
            <span className="kp-demo-menu flex" aria-hidden="true"><Menu className="h-4 w-4" /></span>
            <span className="min-w-0 truncate text-xs font-semibold sm:text-sm">Olá, <span className="font-semibold">{DEMO_NAME}</span></span>
            <span className="ml-auto flex items-center gap-1 sm:gap-2">
              <span className="kp-demo-menu flex" aria-hidden="true"><Bell className="h-4 w-4" /></span>
              <span className="kp-demo-menu hidden sm:flex" aria-hidden="true"><Moon className="h-4 w-4" /></span>
              <span className="kp-demo-tier hidden md:flex">🥉 Bronze · MT 0 – 100k</span>
              <span className="kp-avatar" aria-hidden="true">N</span>
            </span>
          </header>

          <div className="flex min-h-[390px] sm:min-h-[460px]">
            <aside className="kp-demo-sidebar hidden md:block w-52 shrink-0 border-r border-border p-5">
              <div className="flex items-center gap-2 mb-6"><img src={kashpayLogo} className="h-6 w-6" alt="" /><strong className="text-sm">KashPay</strong></div>
              <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Seu negócio</p>
              <div className="space-y-1">{navItems.map(item => <Button key={item.key} variant="ghost" aria-pressed={view === item.key} onClick={() => setView(item.key)} className={`w-full justify-start text-xs gap-3 ${view === item.key ? "bg-accent text-primary" : "text-muted-foreground"}`}><item.icon className="h-4 w-4" />{item.label}</Button>)}</div>
              <div className="mt-8 border-t border-border pt-4 flex items-center gap-2 text-xs text-muted-foreground"><LogOut className="h-3.5 w-3.5" />Sair</div>
            </aside>

            <div className="min-w-0 flex-1 p-4 sm:p-8">
              <div className="md:hidden flex gap-1 mb-6 overflow-x-auto" role="group" aria-label="Vistas da demonstração">{navItems.map(item => <Button key={item.key} size="sm" variant="ghost" aria-pressed={view === item.key} onClick={() => setView(item.key)} className={`text-xs shrink-0 ${view === item.key ? "text-primary bg-accent" : "text-muted-foreground"}`}>{item.label}</Button>)}</div>
              <div className="flex justify-between items-start gap-2"><div><p className="text-xs text-muted-foreground mb-1">O SEU ESPAÇO KASHPAY</p><h3 className="text-xl font-semibold">{panel ? panel.heading : "Visão geral"}</h3></div><span className="flex items-center gap-2 text-xs text-muted-foreground border border-border rounded-md p-2">Este mês <ChevronDown className="h-3 w-3" /></span></div>

              {view === "dashboard" ? <><div className="grid grid-cols-1 gap-3 border-b border-border pb-6 mt-8 sm:grid-cols-3">{demoMetrics.map((metric) => <div key={metric.label} className="flex items-baseline justify-between gap-3 sm:block"><p className="text-[10px] sm:text-xs text-muted-foreground">{metric.label}</p><p className="mt-0 text-lg font-semibold whitespace-nowrap sm:mt-2 sm:text-3xl">{demoMetricValue(metric)}</p></div>)}</div><div className="flex justify-between mt-6 text-xs"><strong>Evolução das vendas</strong><span className="text-muted-foreground">Visão ilustrativa</span></div><svg viewBox="0 0 660 170" className="w-full h-36 sm:h-44 mt-4" role="img" aria-label="Ilustração de um gráfico de vendas, sem dados reais"><defs><linearGradient id="kp-revenue-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity=".18"/><stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0"/></linearGradient></defs>{[35,80,125].map(y=><path key={y} d={`M0 ${y} H660`} stroke="hsl(var(--border))" strokeDasharray="3 6"/>)}<path d="M0 140 C40 140 50 90 90 100 S150 140 190 90 S245 120 285 68 S340 94 375 55 S440 85 480 40 S550 65 585 24 S635 42 660 12 L660 170 L0 170Z" fill="url(#kp-revenue-fill)"/><path d="M0 140 C40 140 50 90 90 100 S150 140 190 90 S245 120 285 68 S340 94 375 55 S440 85 480 40 S550 65 585 24 S635 42 660 12" fill="none" stroke="hsl(var(--primary))" strokeWidth="3"/></svg></> : <div className="py-8"><div className="flex items-center justify-between border-b border-border pb-4 text-xs text-muted-foreground"><span>{panel.columns[0]}</span><span>{panel.columns[1]}</span></div>{panel.rows.map((label,i)=><div key={`${label}-${i}`} className="flex justify-between gap-3 items-center py-5 border-b border-border text-sm"><span className="flex items-center gap-3"><span className="kp-demo-icon"><active.icon className="h-4 w-4"/></span>{label}</span><span className="text-primary text-xs flex items-center gap-1"><CheckCircle2 className="h-3 w-3"/>{panel.tag}</span></div>)}</div>}

              <div className="kp-demo-summary"><span><CheckCircle2 className="h-3.5 w-3.5" /> Pagamentos aprovados</span><span><Package className="h-3.5 w-3.5" /> Produtos digitais</span><span><Wallet className="h-3.5 w-3.5" /> Finanças organizadas</span></div>
              <p className="text-[10px] text-muted-foreground mt-4">Demonstração visual · não representa dados de clientes.</p>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 mt-8"><p className="text-sm text-muted-foreground flex items-center gap-2"><BarChart3 className="h-4 w-4 text-primary" /> Menos dispersão. Mais controle.</p><Button variant="ghost" className="text-primary gap-2" asChild><Link to="/login">Entrar no meu painel <ArrowUpRight className="h-4 w-4" /></Link></Button></div>
      </div>
    </section>
  );
};
export default DashboardPreview;
