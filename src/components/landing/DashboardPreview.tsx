import { ArrowUpRight, CheckCircle2, LayoutDashboard, Package, ShoppingCart, Wallet, BarChart3 } from "lucide-react";
import kashpayLogo from "@/assets/kashpay-logo.png";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const DashboardPreview = () => (
  <section className="py-16 md:py-24" id="painel">
    <div className="container px-5 md:px-8">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <p className="text-sm font-semibold text-primary">O seu negócio, em perspectiva</p>
        <h2 className="mt-3 font-bold">Cada venda. Cada detalhe.<br />Tudo no seu painel.</h2>
        <p className="mt-4 text-muted-foreground">Acompanhe receitas, pagamentos e resultados em um só lugar.</p>
      </div>
      <div className="mx-auto max-w-5xl overflow-hidden rounded-xl border border-border bg-card shadow-elevated" aria-label="Exemplo ilustrativo do painel KashPay">
        <div className="flex items-center justify-between border-b border-border px-5 py-3 text-xs text-muted-foreground"><span className="flex gap-1.5" aria-hidden>{[1,2,3].map(n => <span key={n} className="h-2 w-2 rounded-full bg-border" />)}</span><span>KashPay · Visão geral</span><span>Ilustrativo</span></div>
        <div className="flex">
          <aside className="hidden sm:block w-44 shrink-0 border-r border-border p-5">
            <div className="flex items-center gap-2 mb-7"><img src={kashpayLogo} className="h-6 w-6" alt="" /><strong className="text-sm">KashPay</strong></div>
            {[{icon:LayoutDashboard,label:"Visão geral"},{icon:ShoppingCart,label:"Vendas"},{icon:Package,label:"Produtos"},{icon:Wallet,label:"Finanças"},{icon:BarChart3,label:"Relatórios"}].map((item,i) => <div key={item.label} className={`flex gap-2 items-center text-xs mb-2 p-2 rounded-md ${i===0 ? "bg-accent text-primary" : "text-muted-foreground"}`}><item.icon className="h-3.5 w-3.5" />{item.label}</div>)}
          </aside>
          <div className="min-w-0 flex-1 p-5 sm:p-8">
            <div className="flex justify-between items-center"><h3 className="font-semibold">Visão geral</h3><span className="text-xs text-muted-foreground">Últimos 30 dias</span></div>
            <p className="text-xs text-muted-foreground mt-6">Receita total</p><p className="text-3xl font-semibold mt-1">45.200,00 <span className="text-base text-muted-foreground">MT</span></p>
            <div className="grid grid-cols-3 gap-3 border-y border-border py-4 my-5">{[["Vendas","128"],["Ticket médio","353,13 MT"],["Conversão","87,4%"]].map(([l,v]) => <div key={l}><p className="text-[10px] sm:text-xs text-muted-foreground">{l}</p><p className="mt-1 text-sm font-semibold">{v}</p></div>)}</div>
            <svg viewBox="0 0 660 150" className="w-full h-32 sm:h-40" role="img" aria-label="Exemplo de gráfico de receita crescente"><defs><linearGradient id="preview-revenue" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity=".2"/><stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0"/></linearGradient></defs>{[35,75,115].map(y=><path key={y} d={`M0 ${y} H660`} stroke="hsl(var(--border))" strokeDasharray="4 5"/>)}<path d="M0 124 L25 116 L50 120 L75 100 L100 110 L130 85 L160 92 L190 80 L220 94 L250 58 L280 73 L310 50 L345 61 L375 36 L405 44 L440 27 L470 39 L510 15 L540 24 L570 14 L600 22 L630 9 L660 7 L660 150 L0 150Z" fill="url(#preview-revenue)"/><path d="M0 124 L25 116 L50 120 L75 100 L100 110 L130 85 L160 92 L190 80 L220 94 L250 58 L280 73 L310 50 L345 61 L375 36 L405 44 L440 27 L470 39 L510 15 L540 24 L570 14 L600 22 L630 9 L660 7" fill="none" stroke="hsl(var(--primary))" strokeWidth="2.5"/></svg>
            <div className="border-t border-border pt-4 mt-3"><p className="text-xs font-semibold mb-3">Transações recentes</p>{[["Curso de Marketing","1.500,00 MT"],["Guia de negócios","750,00 MT"]].map(([n,v])=><div key={n} className="flex items-center justify-between gap-2 py-2 text-xs"><span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary"/>{n}</span><strong className="whitespace-nowrap">{v}</strong></div>)}</div>
          </div>
        </div>
      </div>
      <div className="text-center mt-7"><Button variant="ghost" className="text-primary gap-2" asChild><Link to="/login">Entrar no meu painel <ArrowUpRight className="h-4 w-4" /></Link></Button></div>
    </div>
  </section>
);
export default DashboardPreview;