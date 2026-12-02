import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowDown, Check } from "lucide-react";
import { Link } from "react-router-dom";
import cards from "@/assets/kashpay-payment-cards.png.asset.json";
import mpesaLogo from "@/assets/mpesa.svg";
import emolaLogo from "@/assets/emola.svg";

const HeroSection = () => (
  <>
    <section id="inicio" className="kp-hero relative overflow-hidden">
      <img src={cards.url} alt="Composição tridimensional exclusiva da KashPay em esmeralda, branco e azul-marinho" className="kp-hero-art absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
      <div className="container relative px-5 md:px-8">
        <div className="kp-hero-copy">
          <p className="kp-eyebrow flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-primary" /> FEITO PARA O SEU PRÓXIMO PASSO</p>
          <h1 className="mt-6 font-semibold">KashPay<span className="block mt-3">Ideias que vendem.<br /><span className="text-primary">Pagamentos<br className="hidden lg:block" /> que conectam.</span></span></h1>
          <p className="mt-7 max-w-sm text-muted-foreground leading-relaxed">O seu talento merece ir mais longe. Venda produtos digitais e receba com M-Pesa e e-Mola, numa só plataforma.</p>
          <div className="mt-8 flex flex-wrap gap-3 items-center">
            <Button size="lg" className="kp-button group gap-3" asChild><Link to="/registro">Começar agora <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link></Button>
            <Button size="lg" variant="ghost" className="gap-2" asChild><a href="#painel">Explorar a KashPay <ArrowDown className="h-4 w-4" /></a></Button>
          </div>
          <p className="mt-5 text-xs text-muted-foreground">Da sua ideia à primeira venda.</p>
        </div>
        <div className="kp-hero-receipt" aria-label="Exemplo ilustrativo de confirmação de pagamento"><span className="kp-check"><Check className="h-5 w-5" /></span><div><p className="text-xs text-muted-foreground">Uma nova possibilidade</p><p className="font-semibold text-sm mt-1">Pagamento confirmado</p></div><span className="text-xs text-primary ml-auto">KashPay</span></div>
      </div>
    </section>
    <div className="kp-payment-strip border-y border-border">
      <div className="container px-5 md:px-8 flex flex-wrap items-center justify-between gap-6 py-6"><p className="text-sm text-muted-foreground">O seu negócio. <span className="text-foreground font-medium">As carteiras que os seus clientes usam.</span></p><div className="flex items-center gap-7"><img src={mpesaLogo} alt="M-Pesa" className="h-9 w-auto" /><span className="h-6 w-px bg-border" /><img src={emolaLogo} alt="e-Mola" className="h-9 w-auto" /><span className="text-xs text-muted-foreground hidden sm:block">Moçambique · MZN</span></div></div>
    </div>
  </>
);
export default HeroSection;
