import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowDown } from "lucide-react";
import { Link } from "react-router-dom";
import BankCards from "./BankCards";
import mpesaLogo from "@/assets/mpesa.svg";
import emolaLogo from "@/assets/emola.svg";

const HeroSection = () => (
  <>
    <section id="inicio" className="kp-hero relative overflow-hidden">
      <div className="container relative px-5 md:px-8">
        <div className="kp-hero-copy">
          <p className="kp-eyebrow flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-primary" /> PAGAMENTOS DIGITAIS · MOÇAMBIQUE</p>
          <h1 className="mt-6 font-semibold">KashPay<span className="block mt-4">O seu talento.<br />O seu próximo<br /><span className="text-primary">pagamento.</span></span></h1>
          <p className="mt-7 max-w-sm text-muted-foreground leading-relaxed">O seu talento merece ir mais longe. Venda produtos digitais e receba com M-Pesa e e-Mola, numa só plataforma.</p>
          <div className="mt-8 flex flex-wrap gap-3 items-center">
            <Button size="lg" className="kp-button group gap-3" asChild><Link to="/registro">Criar conta <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link></Button>
            <Button size="lg" variant="ghost" className="kp-secondary-button gap-2" asChild><a href="#painel">Conhecer a plataforma <ArrowDown className="h-4 w-4" /></a></Button>
          </div>
          <p className="mt-5 text-xs text-muted-foreground">Da sua ideia à primeira venda.</p>
        </div>
        <BankCards />
      </div>
    </section>
    <div className="kp-payment-strip border-y border-border">
      <div className="container px-5 md:px-8 flex flex-wrap items-center justify-between gap-6 py-6"><p className="text-sm text-muted-foreground">O seu negócio. <span className="text-foreground font-medium">As carteiras que os seus clientes usam.</span></p><div className="flex items-center gap-7"><img src={mpesaLogo} alt="M-Pesa" className="h-9 w-auto" /><span className="h-6 w-px bg-border" /><img src={emolaLogo} alt="e-Mola" className="h-9 w-auto" /><span className="text-xs text-muted-foreground hidden sm:block">Moçambique · MZN</span></div></div>
    </div>
  </>
);
export default HeroSection;
