import { ArrowUpRight, Check } from "lucide-react";
import mpesaLogo from "@/assets/mpesa.svg";
import emolaLogo from "@/assets/emola.svg";
const methods = [
  { logo: mpesaLogo, name: "M-Pesa", by: "Vodacom", text: "O cliente recebe o pedido no telemóvel e confirma com o PIN M-Pesa." },
  { logo: emolaLogo, name: "e-Mola", by: "Movitel", text: "Pagamento pela carteira e-Mola, confirmado pelo cliente com o PIN." },
];
const IntegrationsSection = () => (
  <section id="pagamentos" className="kp-section">
    <div className="container px-5 md:px-8 grid lg:grid-cols-[1fr_1.15fr] gap-12 lg:gap-24 items-center"><div><p className="kp-eyebrow">03 / CONEXÕES QUE IMPORTAM</p><h2 className="mt-4 font-semibold">Perto dos seus clientes.<br /><span className="text-primary">Perto do seu próximo pagamento.</span></h2><p className="mt-6 text-muted-foreground text-sm leading-relaxed max-w-sm">Receba pelas carteiras que fazem parte do dia a dia em Moçambique. Acompanhe o saldo e os levantamentos no seu painel.</p><p className="mt-6 flex gap-2 items-center text-xs text-muted-foreground"><Check className="h-4 w-4 text-primary" /> Pagamentos em meticais · MZN</p></div><div className="kp-methods">{methods.map(m=><article key={m.name} className="kp-method group"><div className="flex items-center justify-between"><img src={m.logo} alt={m.name} className="h-14 w-auto" loading="lazy" /><ArrowUpRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" /></div><div className="flex justify-between items-end mt-8"><h3 className="text-2xl font-semibold">{m.name}</h3><span className="text-xs text-muted-foreground">{m.by}</span></div><p className="mt-4 text-sm text-muted-foreground leading-relaxed">{m.text}</p></article>)}</div></div>
  </section>
);
export default IntegrationsSection;
