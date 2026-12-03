import { useState } from "react";
import { ShieldCheck, Smartphone } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import mpesaLogo from "@/assets/mpesa.svg";
import emolaLogo from "@/assets/emola.svg";
import mcxLogo from "@/assets/multicaixa-express.svg";
import refLogo from "@/assets/referencia.svg";

type Method = "mpesa" | "emola" | "mcx" | "ref";
const META: Record<Method, { label: string; logo: string; stacked?: boolean }> = {
  mpesa: { label: "M-Pesa", logo: mpesaLogo }, emola: { label: "e-Mola", logo: emolaLogo },
  mcx: { label: "Multicaixa Express", logo: mcxLogo, stacked: true }, ref: { label: "Referência", logo: refLogo, stacked: true },
};

/** Static replica of the public checkout (src/pages/Checkout.tsx) for the product editor. Nothing here submits or charges. */
export default function CheckoutPreview({ theme, style, bannerUrl, bannerAlt, name, description, imageUrl, price, currency, paymentMethods }: {
  theme: string; style?: Record<string, string>; bannerUrl: string; bannerAlt: string; name: string; description: string;
  imageUrl: string; price: string; currency: "MZN" | "AOA"; paymentMethods: string[];
}) {
  const isAOA = currency === "AOA";
  const all: Method[] = isAOA ? ["mcx", "ref"] : ["mpesa", "emola"];
  const expanded = (paymentMethods ?? []).flatMap(m => (m === "zenofy" ? ["mpesa", "emola"] : [m]));
  const filtered = all.filter(m => expanded.includes(m));
  const methods = filtered.length ? filtered : all;
  const [method, setMethod] = useState<Method>(methods[0]);
  const active = methods.includes(method) ? method : methods[0];
  const title = name || "Nome do produto";

  return <div className="kp-checkout-appearance pointer-events-auto bg-muted/30 text-foreground" data-theme={theme} style={style as React.CSSProperties} aria-label="Prévia do checkout">
    <div className="bg-destructive py-2.5 text-center text-sm font-bold tracking-wide text-destructive-foreground">Oferta expira em <span className="font-mono">10:00</span></div>
    <div className="flex justify-center pb-8">
      <div className={`w-full max-w-[420px] ${bannerUrl ? "" : "pt-4"}`}>
        {bannerUrl && <img src={bannerUrl} alt={bannerAlt || title} className="block h-auto w-full" />}
        <div className={`overflow-hidden border border-border/50 bg-card shadow-card ${bannerUrl ? "rounded-b-xl" : "rounded-xl"}`}>
          <div className="flex items-center justify-between px-5 pb-3 pt-5">
            <span className="flex items-center gap-1.5 text-sm font-bold"><ShieldCheck className="h-4 w-4 text-primary" />Compra segura</span>
            <span className="flex items-center gap-1.5 text-sm text-muted-foreground"><img src={isAOA ? "https://flagcdn.com/w40/ao.png" : "https://flagcdn.com/w40/mz.png"} alt={isAOA ? "AO" : "MZ"} className="h-3.5 w-5 rounded-sm object-cover" />{isAOA ? "Angola" : "Moçambique"}</span>
          </div>
          <div className="flex items-center gap-3 border-b border-border/50 px-5 pb-4">
            {imageUrl ? <img src={imageUrl} alt={title} className="h-14 w-14 shrink-0 rounded-lg object-cover" /> : <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-primary/10"><Smartphone className="h-6 w-6 text-primary" /></div>}
            <div className="min-w-0"><p className="truncate text-base font-bold">{title}</p>{description && <p className="truncate text-xs text-muted-foreground">{description}</p>}<p className="mt-0.5 text-lg font-bold text-primary">{price}</p></div>
          </div>
          <div className="space-y-3 p-5">
            <div className="space-y-1.5"><Label className="text-sm">Nome completo</Label><Input readOnly tabIndex={-1} placeholder="Seu nome" /></div>
            <div className="space-y-1.5"><Label className="text-sm">Email</Label><Input readOnly tabIndex={-1} placeholder="seu@email.com" /></div>
            <div className="space-y-1.5"><Label className="text-sm">Número do WhatsApp</Label><Input readOnly tabIndex={-1} placeholder={isAOA ? "9XX XXX XXX" : "8X XXX XXXX"} /></div>
            <div className="space-y-1.5"><Label className="text-sm">Método de pagamento</Label>
              <div className={`grid gap-2 ${methods.length === 1 ? "grid-cols-1" : "grid-cols-2"}`}>{methods.map(m => <button key={m} type="button" onClick={() => setMethod(m)} aria-label={`Prévia: ${META[m].label}`} className={`flex items-center justify-center rounded-lg border-2 px-3 py-3 transition-all ${META[m].stacked ? "flex-col gap-1" : "gap-2"} ${active === m ? "border-primary bg-primary/5 text-foreground" : "border-border bg-background text-muted-foreground hover:border-primary/30"}`}><img src={META[m].logo} alt="" className="h-8 w-8 object-contain" /><span className={META[m].stacked ? "text-center text-xs font-semibold leading-tight" : "text-sm font-semibold"}>{META[m].label}</span></button>)}</div>
            </div>
            {(active === "mpesa" || active === "emola") && <div className="space-y-1.5"><Label className="text-sm">Número {active === "mpesa" ? "M-Pesa" : "e-Mola"}</Label><Input readOnly tabIndex={-1} placeholder={active === "mpesa" ? "84/85XXXXXXX" : "86/87XXXXXXX"} /><p className="text-xs text-muted-foreground">Vai receber um pedido no telemóvel para confirmar com o seu PIN.</p></div>}
            {active === "mcx" && <div className="space-y-1.5"><Label className="text-sm">Número de pagamento</Label><Input readOnly tabIndex={-1} placeholder="9XXXXXXXX" /></div>}
            <div className="mt-2 flex items-center justify-between border-t border-border/50 pt-3"><span className="truncate text-sm font-medium text-muted-foreground">{title}</span><span className="text-sm font-bold">{price}</span></div>
            <Button type="button" tabIndex={-1} className="h-12 w-full text-base font-bold">{active === "ref" ? "Gerar referência" : "Comprar agora"}</Button>
            <p className="pt-1 text-center text-xs text-muted-foreground">🔒 Pagamento seguro e criptografado</p>
          </div>
        </div>
      </div>
    </div>
  </div>;
}
