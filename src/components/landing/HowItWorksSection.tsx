import { Link2, Smartphone, PackageCheck, ArrowUpRight } from "lucide-react";
const steps = [
  { icon: Link2, title: "Crie o seu link", text: "Cadastre o produto e tenha uma página de pagamento pronta para partilhar." },
  { icon: Smartphone, title: "Partilhe com o mundo", text: "Envie o link nas suas redes sociais, campanhas ou conversas com clientes." },
  { icon: PackageCheck, title: "Receba e acompanhe", text: "O cliente paga, recebe o material e a venda aparece no seu painel." },
];
const HowItWorksSection = () => (
  <section id="como-funciona" className="py-16 md:py-24">
    <div className="container px-5 md:px-8"><div className="text-center max-w-xl mx-auto"><p className="text-sm font-semibold text-primary">Simples do início ao fim</p><h2 className="mt-3 font-bold">Do link ao pagamento,<br />em três passos.</h2></div><ol className="grid md:grid-cols-3 gap-5 mt-12">{steps.map((s,i)=><li key={s.title} className={`rounded-xl p-7 ${i===1 ? "bg-muted" : "bg-accent/60"}`}><div className="flex justify-between items-center"><span className="text-xs font-semibold text-primary">0{i+1}</span><s.icon className="h-5 w-5 text-primary"/></div><h3 className="mt-8 text-lg font-semibold">{s.title}</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.text}</p><ArrowUpRight className="mt-6 h-4 w-4 text-primary"/></li>)}</ol></div>
  </section>
);
export default HowItWorksSection;
