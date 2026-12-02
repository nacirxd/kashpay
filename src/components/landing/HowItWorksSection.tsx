import { Link2, Smartphone, PackageCheck, ArrowUpRight } from "lucide-react";
const steps = [
  { icon: Link2, title: "A sua ideia ganha um link.", text: "Cadastre o produto e tenha uma página de pagamento pronta para partilhar.", detail: "kashpay.shop / o-seu-produto" },
  { icon: Smartphone, title: "A sua audiência torna-se cliente.", text: "Partilhe nas redes sociais, nas suas campanhas ou numa conversa pelo WhatsApp.", detail: "M-Pesa · e-Mola" },
  { icon: PackageCheck, title: "O pagamento vira possibilidade.", text: "Com o pagamento confirmado, o cliente acede ao material e a venda aparece no seu painel.", detail: "Pagamento confirmado" },
];
const HowItWorksSection = () => (
  <section id="como-funciona" className="kp-section">
    <div className="container px-5 md:px-8"><div className="max-w-2xl"><p className="kp-eyebrow">02 / SIMPLES, COMO DEVE SER</p><h2 className="mt-4 font-semibold">Da ideia à venda.<br /><span className="text-muted-foreground">Sem complicar o caminho.</span></h2></div><ol className="grid md:grid-cols-3 gap-8 md:gap-12 mt-14">{steps.map((s,i)=><li key={s.title} className="kp-step"><div className="flex justify-between items-center border-b border-border pb-5"><span className="text-5xl font-light text-primary">0{i+1}</span><s.icon className="h-6 w-6 text-muted-foreground"/></div><h3 className="mt-7 text-xl font-semibold max-w-xs">{s.title}</h3><p className="mt-4 text-sm leading-relaxed text-muted-foreground">{s.text}</p><div className="mt-6 flex items-center gap-2 text-xs text-primary"><ArrowUpRight className="h-4 w-4" />{s.detail}</div></li>)}</ol></div>
  </section>
);
export default HowItWorksSection;
