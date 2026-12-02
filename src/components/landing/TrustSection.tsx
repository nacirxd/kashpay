import { CheckCircle2, Bell } from "lucide-react";
const TrustSection = () => (
  <section className="bg-brand-ink text-brand-on-ink py-16 md:py-20">
    <div className="container px-5 md:px-8 grid md:grid-cols-2 gap-10 md:gap-20 items-center">
      <div><p className="flex gap-2 items-center text-brand-mint text-sm font-medium"><Bell className="h-4 w-4" /> Cada venda importa</p><h2 className="mt-4 font-bold">O seu negócio não para.<br /><span className="text-brand-mint">Os seus resultados também não.</span></h2><p className="mt-5 text-sm leading-relaxed opacity-70 max-w-md">Acompanhe os pagamentos aprovados e receba avisos de vendas no painel e nos aparelhos com notificações ativadas.</p></div>
      <div className="space-y-3" aria-label="Exemplos ilustrativos de notificações"><p className="text-xs opacity-50">Exemplo de atividade</p>{[["Curso de Marketing","1.500,00 MT","Agora"],["E-book de negócios","750,00 MT","Há 2 min"],["Mentoria online","2.000,00 MT","Há 5 min"]].map(([p,v,t])=><div key={p} className="flex items-center gap-3 rounded-lg bg-background text-foreground p-4 shadow-soft"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent"><CheckCircle2 className="h-5 w-5 text-primary"/></span><div className="min-w-0 flex-1"><p className="text-xs font-semibold">Pagamento recebido</p><p className="text-xs text-muted-foreground mt-1 truncate">{p}</p></div><div className="shrink-0 text-right"><p className="text-sm font-semibold">+ {v}</p><p className="text-[10px] text-muted-foreground mt-1">{t}</p></div></div>)}</div>
    </div>
  </section>
);
export default TrustSection;
