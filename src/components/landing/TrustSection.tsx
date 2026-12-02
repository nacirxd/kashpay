import { Check, Bell, Smartphone } from "lucide-react";
import kashpayLogo from "@/assets/kashpay-logo.png";
const TrustSection = () => (
  <section className="kp-notifications overflow-hidden bg-brand-ink text-brand-on-ink">
    <div className="container px-5 md:px-8 grid lg:grid-cols-2 gap-12 lg:gap-24 items-center">
      <div className="py-16 md:py-24"><p className="kp-eyebrow text-brand-mint flex items-center gap-2"><Bell className="h-4 w-4" /> O SOM DE UMA NOVA VENDA</p><h2 className="mt-5 font-semibold">Você cria.<br />Você partilha.<br /><span className="text-brand-mint">A KashPay avisa.</span></h2><p className="mt-6 text-sm leading-relaxed text-brand-on-ink/65 max-w-sm">Esteja perto do seu negócio, mesmo longe da secretária. Receba avisos de vendas nos aparelhos com notificações ativadas.</p><div className="mt-8 flex gap-3 items-center text-sm text-brand-on-ink/80"><Smartphone className="h-5 w-5 text-brand-mint" /> O seu negócio acompanha você.</div></div>
      <div className="kp-notification-scene" aria-label="Exemplos ilustrativos de notificações de vendas"><div className="kp-phone-outline" aria-hidden="true"><div className="kp-phone-camera" /><p className="text-center text-5xl font-light mt-12">09:41</p><p className="text-center text-xs text-brand-on-ink/50 mt-2">Um novo dia. Novas possibilidades.</p></div><div className="kp-notification-stack">{[["M-Pesa", "Agora"],["e-Mola", "Há pouco"],["M-Pesa", "Hoje"]].map(([method,time],i)=><div key={`${method}-${i}`} className="kp-notification"><img src={kashpayLogo} alt="" className="h-10 w-10 shrink-0 rounded-lg" /><div className="min-w-0 flex-1"><div className="flex justify-between gap-2 text-[10px] text-muted-foreground"><span>KASHPAY</span><span>{time}</span></div><p className="text-sm font-semibold mt-1">Uma nova venda aprovada!</p><p className="text-xs text-muted-foreground mt-1">Pagamento recebido via {method}</p></div><Check className="h-4 w-4 text-primary shrink-0"/></div>)}<p className="text-[10px] text-brand-on-ink/45 text-center mt-5">Notificações ilustrativas</p></div></div>
    </div>
  </section>
);
export default TrustSection;
