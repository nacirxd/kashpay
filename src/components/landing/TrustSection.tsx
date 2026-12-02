import { Check, Bell, Smartphone, Signal, Wifi, BatteryFull, Flashlight, Camera } from "lucide-react";
import kashpayLogo from "@/assets/kashpay-logo.png";
const TrustSection = () => (
  <section className="kp-notifications overflow-hidden bg-brand-ink text-brand-on-ink">
    <div className="container px-5 md:px-8 kp-notifications-layout">
      <div className="kp-notifications-copy">
        <p className="kp-eyebrow text-brand-mint flex items-center gap-2"><Bell className="h-4 w-4" /> O SOM DE UMA NOVA VENDA</p>
        <h2 className="mt-6 font-semibold">Você cria.<br />Você partilha.<br /><span className="text-brand-mint">A KashPay avisa.</span></h2>
        <p className="mt-6 text-sm leading-relaxed text-brand-on-ink/65 max-w-sm">Esteja perto do seu negócio, mesmo longe da secretária. Receba avisos de vendas nos aparelhos com notificações ativadas.</p>
        <div className="kp-notifications-note"><span className="kp-notifications-note-icon"><Smartphone className="h-5 w-5" /></span><span>O seu negócio acompanha você.</span></div>
      </div>
      <div className="kp-notification-scene" role="img" aria-label="Celular com três exemplos ilustrativos de avisos de vendas aprovadas por M-Pesa e e-Mola">
        <div className="kp-phone-outline" aria-hidden="true">
          <div className="kp-phone-display">
            <div className="kp-phone-status"><span>9:41</span><div className="kp-phone-camera" /><span className="flex items-center gap-1"><Signal size={12} /><Wifi size={12} /><BatteryFull size={17} /></span></div>
            <div className="kp-phone-clock"><p>Quarta-feira, 2 de dezembro</p><span>09:41</span></div>
            <div className="kp-phone-bottom"><span><Flashlight size={17} /></span><span><Camera size={17} /></span></div>
            <div className="kp-phone-home" />
          </div>
        </div>
        <div className="kp-notification-stack" aria-hidden="true">
          {[["M-Pesa", "Agora"], ["e-Mola", "Há pouco"], ["M-Pesa", "Hoje"]].map(([method, time], i) => (
            <div key={`${method}-${i}`} className="kp-notification">
              <img src={kashpayLogo} alt="" className="kp-notification-logo" />
              <div className="min-w-0 flex-1">
                <div className="kp-notification-meta"><span>KashPay</span><span>{time}</span></div>
                <p className="kp-notification-title">Uma nova venda aprovada!</p>
                <p className="kp-notification-detail">Pagamento recebido via {method}</p>
              </div>
              <span className="kp-notification-check"><Check size={12} strokeWidth={2.5} /></span>
            </div>
          ))}
        </div>
        <p className="kp-notification-caption">Notificações ilustrativas</p>
      </div>
    </div>
  </section>
);
export default TrustSection;
