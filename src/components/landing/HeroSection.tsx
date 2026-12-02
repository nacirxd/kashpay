import { Button } from "@/components/ui/button";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import cards from "@/assets/kashpay-payment-cards.png.asset.json";

const HeroSection = () => (
  <section id="inicio" className="fintech-hero relative overflow-hidden bg-muted">
    <img src={cards.url} alt="Cartões KashPay em verde esmeralda, branco e azul-marinho" className="fintech-hero-image absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
    <div className="container relative h-full px-5 md:px-8 flex items-end pb-14 md:items-center md:pb-0">
      <div className="max-w-[530px]">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary"><span className="h-1.5 w-1.5 rounded-full bg-primary" /> Pagamentos digitais, novas possibilidades</p>
        <h1 className="mt-5 text-[46px] md:text-[64px] leading-[1.08] font-bold">KashPay<span className="block text-[34px] md:text-[48px] mt-2">O seu próximo<br /><span className="text-primary">pagamento começa aqui.</span></span></h1>
        <p className="mt-5 max-w-[420px] text-base leading-relaxed text-muted-foreground">Venda produtos digitais, receba com M-Pesa e e-Mola e acompanhe o crescimento do seu negócio.</p>
        <div className="flex flex-wrap items-center gap-3 mt-7">
          <Button size="lg" className="rounded-full gap-2 px-6" asChild><Link to="/registro">Criar conta <ArrowRight className="h-4 w-4" /></Link></Button>
          <Button variant="ghost" size="lg" className="gap-2" asChild><a href="#painel">Conhecer a plataforma <ArrowRight className="h-4 w-4" /></a></Button>
        </div>
        <p className="flex items-center gap-2 text-xs text-muted-foreground mt-6"><ShieldCheck className="h-4 w-4 text-primary" /> Pagamentos confirmados. Negócios conectados.</p>
      </div>
    </div>
  </section>
);
export default HeroSection;
