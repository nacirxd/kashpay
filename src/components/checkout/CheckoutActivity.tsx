import { useEffect, useState } from "react";
import { UserRound, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { activityMessage, namesFor, provinceFor, checkoutProvinces, type CheckoutAppearance } from "@/lib/checkoutAppearance";
import "./appearance.css";

export function ActivityFace({ settings, name, product, province, onClose }: { settings: CheckoutAppearance; name: string; product: string; province?: string; onClose?: () => void }) {
  return <div className="kp-activity-popup flex items-center gap-3 rounded-lg border border-border bg-card p-3 text-card-foreground shadow-elevated">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><UserRound className="h-5 w-5" /></div>
    <div className="min-w-0 flex-1"><p className="break-words text-sm font-medium">{activityMessage(settings.message, name, product)}</p><p className="mt-1 text-xs text-muted-foreground">{province || provinceFor(settings.country, 0)}</p><p className="mt-0.5 text-[11px] text-muted-foreground">Demonstração</p></div>
    {onClose && <Button type="button" variant="ghost" size="icon" className="h-7 w-7 shrink-0" aria-label="Fechar aviso" onClick={onClose}><X className="h-3.5 w-3.5" /></Button>}
  </div>;
}
export default function CheckoutActivity({ settings, product, paused }: { settings: CheckoutAppearance; product: string; paused: boolean }) {
  const [activity, setActivity] = useState<{ name: string; province: string } | null>(null);
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    setActivity(null);
    if (!settings.popupEnabled || paused || dismissed) return;
    const pool = [...namesFor(settings)].sort(() => Math.random() - 0.5);
    const provinceOffset = Math.floor(Math.random() * checkoutProvinces[settings.country].length);
    let count = 0;
    let next: ReturnType<typeof setTimeout>;
    let hide: ReturnType<typeof setTimeout>;
    const show = () => {
      if (document.visibilityState === "hidden") { next = setTimeout(show, 1000); return; }
      setActivity({ name: pool[count % pool.length], province: provinceFor(settings.country, provinceOffset + count) }); count++;
      hide = setTimeout(() => setActivity(null), settings.duration * 1000);
      if (count < settings.limit) next = setTimeout(show, (settings.duration + settings.interval) * 1000);
    };
    next = setTimeout(show, settings.delay * 1000);
    return () => { clearTimeout(next); clearTimeout(hide); };
  }, [settings, paused, dismissed]);
  if (!activity || paused) return null;
  return <aside aria-live="polite" className={`fixed bottom-4 z-40 w-[calc(100%-2rem)] max-w-sm ${settings.position === "right" ? "right-4" : "left-4"}`}><ActivityFace settings={settings} name={activity.name} province={activity.province} product={product} onClose={() => { setActivity(null); setDismissed(true); }} /></aside>;
}