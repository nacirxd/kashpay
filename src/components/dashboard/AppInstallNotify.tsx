import { useEffect, useState } from "react";
import { Bell, BellRing, Download, Loader2, Share, Smartphone, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import saleChing from "@/assets/sale-ching.mp3.asset.json";

const VAPID_PUBLIC_KEY = "BMWZMuhR9VI576ObSFez08gU_RJzP0Ofyr__rrPFmeRV2UTjY_gcE_IIfN2_3K7BMdeBeQK1qKuTo2iRb9ww9TQ";

const inIframe = (() => { try { return window.self !== window.top; } catch { return true; } })();
const isPreview = location.hostname.includes("id-preview--") || location.hostname.includes("lovableproject.com");
const swAllowed = "serviceWorker" in navigator && !inIframe && !isPreview;

function urlB64ToUint8Array(base64: string) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const AppInstallNotify = ({ settings = false, controls = "all" }: { settings?: boolean; controls?: "all" | "install" | "notifications" }) => {
  const { user } = useAuth();
  const [installEvt, setInstallEvt] = useState<InstallPromptEvent | null>(null);
  const [installHelp, setInstallHelp] = useState(false);
  const [installed, setInstalled] = useState(() => window.matchMedia?.("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const h = (e: Event) => { e.preventDefault(); setInstallEvt(e as InstallPromptEvent); };
    const onInstalled = () => { setInstalled(true); setInstallEvt(null); setInstallHelp(false); };
    window.addEventListener("beforeinstallprompt", h);
    window.addEventListener("appinstalled", onInstalled);
    const onMsg = (e: MessageEvent) => {
      if (!settings && e.data?.type === "SALE_PUSH") {
        const audio = new Audio(saleChing.url);
        audio.play().catch(() => {});
      }
    };
    if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", onMsg);
    if (swAllowed) {
      navigator.serviceWorker.register("/sw.js").then(async (reg) => {
        const sub = "pushManager" in reg ? await reg.pushManager.getSubscription() : null;
        const ok = !!sub && Notification.permission === "granted";
        setEnabled(ok);
        if (ok && sub) await saveSub(sub); // garante que este aparelho está registado
      }).catch(() => {});
    } else if ("serviceWorker" in navigator && (inIframe || isPreview)) {
      navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister()));
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", h);
      window.removeEventListener("appinstalled", onInstalled);
      if ("serviceWorker" in navigator) navigator.serviceWorker.removeEventListener("message", onMsg);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, settings]);

  const saveSub = async (sub: PushSubscription) => {
    if (!user?.id) return false;
    const j = sub.toJSON() as any;
    const { error } = await supabase.from("push_subscriptions").upsert(
      { user_id: user.id, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth },
      { onConflict: "endpoint" }
    );
    if (error) console.error("[push] erro a guardar", error);
    return !error;
  };

  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isStandalone = window.matchMedia?.("(display-mode: standalone)").matches || (navigator as any).standalone === true;

  const enableNotifications = async () => {
    if (isIOS && !isStandalone) {
      setInstallHelp(true);
      return;
    }
    if (!swAllowed || !("PushManager" in window) || !("Notification" in window)) {
      toast.error("Este navegador não suporta notificações. Use o Chrome (Android) ou o app instalado no iPhone.");
      return;
    }
    setBusy(true);
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") {
        toast.error("Notificações bloqueadas. Ative-as nas definições do telemóvel para o KashPay.");
        return;
      }
      const reg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64ToUint8Array(VAPID_PUBLIC_KEY) });
      if (!(await saveSub(sub))) { toast.error("Não foi possível ativar as notificações."); return; }
      setEnabled(true);
      toast.success("Notificações de vendas ativadas!");
      reg.showNotification("KashPay", { body: "Vai receber aqui um aviso a cada venda aprovada.", icon: "/favicon.ico" }).catch(() => {});
    } catch (e) {
      console.error("[push]", e);
      toast.error("Falha ao ativar notificações. Feche e abra o app e tente de novo.");
    } finally { setBusy(false); }
  };

  const install = async () => {
    if (!installEvt) { setInstallHelp(true); return; }
    try {
      await installEvt.prompt();
      await installEvt.userChoice;
      setInstallEvt(null);
    } catch { setInstallHelp(true); }
  };

  return (
    <>
      {controls !== "notifications" && (settings || (installEvt && !installed)) && (
        <Button variant={settings ? "outline" : "ghost"} size={settings ? "default" : "icon"} onClick={install} disabled={installed} title={installed ? "App instalado" : "Baixar o app"} aria-label={installed ? "App instalado" : "Baixar o app"}
          className="h-auto min-h-10 gap-2 whitespace-normal">
          {installed ? <Check className="h-4 w-4 shrink-0" /> : <Download className="h-4 w-4 shrink-0" />}
          {settings && (installed ? "App instalado" : "Baixar o app")}
        </Button>
      )}
      {settings && controls !== "install" && <Button onClick={enableNotifications} disabled={busy || enabled} variant={enabled ? "outline" : "default"} className="h-auto min-h-10 gap-2 whitespace-normal text-left" title={enabled ? "Notificações de vendas ativadas" : "Ativar notificações de vendas"}>
        {busy ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" /> : enabled ? <BellRing className="h-4 w-4 shrink-0" /> : <Bell className="h-4 w-4 shrink-0" />}
        {busy ? "Ativando…" : enabled ? "Notificações de vendas ativadas" : "Ativar notificações de vendas"}
      </Button>}
      <Dialog open={installHelp} onOpenChange={setInstallHelp}>
        <DialogContent className="w-[calc(100%-2rem)] rounded-lg">
          <DialogHeader>
            <Smartphone className="mb-3 h-8 w-8 text-primary" />
            <DialogTitle>Adicionar a KashPay ao ecrã principal</DialogTitle>
            <DialogDescription>{isIOS ? "No iPhone ou iPad, abra a KashPay no Safari." : "No Safari, use Partilhar para adicionar a KashPay ao ecrã principal. No Android, use o menu do Chrome."}</DialogDescription>
          </DialogHeader>
          <ol className="space-y-4 text-sm">
            <li className="flex items-center gap-3"><Share className="h-5 w-5 shrink-0 text-primary" /><span>No Safari, toque em <strong>Partilhar</strong>.</span></li>
            <li className="flex items-center gap-3"><Smartphone className="h-5 w-5 shrink-0 text-primary" /><span>Escolha <strong>Adicionar ao ecrã principal</strong> e confirme em <strong>Adicionar</strong>.</span></li>
            <li className="flex items-center gap-3"><Bell className="h-5 w-5 shrink-0 text-primary" /><span>Abra pelo ícone da KashPay e ative as notificações de vendas nas Configurações.</span></li>
          </ol>
          {!isIOS && <p className="text-sm text-muted-foreground">No Chrome: menu ⋮ → Instalar app ou Adicionar ao ecrã principal. No computador, procure a opção de instalação na barra de endereço ou no menu do navegador.</p>}
          <Button onClick={() => setInstallHelp(false)}>Entendi</Button>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AppInstallNotify;
