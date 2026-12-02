import { Button } from "@/components/ui/button";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
const CTASection = () => (
  <section className="kp-cta overflow-hidden bg-brand-ink text-brand-on-ink">
    <div className="container px-5 md:px-8 relative py-20 md:py-28"><p className="kp-eyebrow text-brand-mint">O PRÓXIMO PASSO É SEU</p><div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10 mt-6"><div className="max-w-2xl"><h2 className="font-semibold">Grandes ideias.<br /><span className="text-brand-mint">Novos começos.</span></h2><p className="mt-6 text-sm text-brand-on-ink/65 max-w-md leading-relaxed">Crie a sua conta. Depois da aprovação, transforme o que você sabe fazer em novas possibilidades com a KashPay.</p></div><div className="flex flex-col items-start gap-4"><Button size="lg" className="kp-button gap-8 group" asChild><Link to="/registro">Criar minha conta <ArrowUpRight className="h-5 w-5 transition-transform group-hover:-translate-y-1" /></Link></Button><Button variant="ghost" className="text-brand-on-ink/80 gap-2" asChild><Link to="/login">Já tenho conta <ArrowRight className="h-4 w-4" /></Link></Button></div></div><div className="kp-cta-word" aria-hidden="true">KashPay</div></div>
  </section>
);
export default CTASection;
