import { MousePointerClick, PackageCheck, Smartphone, SlidersHorizontal, ArrowUpRight, Link2 } from "lucide-react";
const items = [
  { icon: Link2, title: "Um link. Muitas possibilidades.", text: "Venda cursos, e-books e outros produtos digitais com uma página de pagamento própria." },
  { icon: PackageCheck, title: "Da confirmação ao conteúdo.", text: "Com o pagamento aprovado, o cliente segue para o link do material configurado no produto." },
  { icon: Smartphone, title: "Pensado para o telemóvel.", text: "Uma experiência que acompanha os seus clientes, das redes sociais ao pagamento." },
  { icon: SlidersHorizontal, title: "O negócio nas suas mãos.", text: "Organize produtos, consulte vendas e acompanhe as finanças sem saltar entre ferramentas." },
];
const BenefitsSection = () => (
  <section id="beneficios" className="kp-section bg-muted">
    <div className="container px-5 md:px-8"><div className="flex flex-col md:flex-row md:items-end justify-between gap-6"><div><p className="kp-eyebrow">04 / MAIS ESPAÇO PARA CRESCER</p><h2 className="mt-4 font-semibold">Menos obstáculos.<br />Mais do seu potencial.</h2></div><MousePointerClick className="h-10 w-10 text-primary hidden md:block" /></div><div className="grid sm:grid-cols-2 mt-12 gap-x-16">{items.map((it,i)=><article key={it.title} className="kp-benefit group border-t border-border py-8"><div className="flex items-center justify-between"><it.icon className="h-6 w-6 text-primary" /><span className="text-xs text-muted-foreground">0{i+1}</span></div><h3 className="mt-5 text-xl font-semibold flex justify-between gap-4">{it.title}<ArrowUpRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" /></h3><p className="mt-3 max-w-sm text-sm text-muted-foreground leading-relaxed">{it.text}</p></article>)}</div></div>
  </section>
);
export default BenefitsSection;
