import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, CheckCheck, Loader2, Megaphone, RefreshCw, ShoppingBag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { buildNotificationFeed, unreadNotifications, type FeedNotification } from "@/lib/notificationFeed";
import { toast } from "sonner";

export default function NotificationCenter() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<FeedNotification[]>([]);
  const [lastRead, setLastRead] = useState("1970-01-01T00:00:00Z");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [marking, setMarking] = useState(false);
  const [filter, setFilter] = useState<"all" | "update" | "sale">("all");
  const generation = useRef(0);

  const load = useCallback(async () => {
    if (!user) return;
    const current = ++generation.current;
    try {
      const [news, sales, read] = await Promise.all([
        supabase.from("platform_announcements").select("*").order("created_at", { ascending: false }).limit(30),
        supabase.from("sales").select("id, valor, status, created_at, products!sales_product_id_fkey(currency)").eq("user_id", user.id).eq("status", "approved").order("created_at", { ascending: false }).limit(30),
        supabase.from("notification_read_state").select("last_read_at").eq("user_id", user.id).maybeSingle(),
      ]);
      if (news.error || sales.error || read.error) throw new Error("load");
      if (current !== generation.current) return;
      setItems(buildNotificationFeed(news.data || [], (sales.data || []).map((sale) => ({ ...sale, currency: sale.products?.currency }))));
      setLastRead(read.data?.last_read_at || "1970-01-01T00:00:00Z");
      setError(false);
    } catch { if (current === generation.current) setError(true); }
    finally { if (current === generation.current) setLoading(false); }
  }, [user]);

  useEffect(() => {
    setItems([]); setLoading(true); setLastRead("1970-01-01T00:00:00Z");
    load();
    const refresh = () => { if (document.visibilityState === "visible") load(); };
    const onPush = (event: MessageEvent) => { if (event.data?.type === "SALE_PUSH") refresh(); };
    const timer = window.setInterval(refresh, 60000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    navigator.serviceWorker?.addEventListener("message", onPush);
    return () => { generation.current++; clearInterval(timer); window.removeEventListener("focus", refresh); document.removeEventListener("visibilitychange", refresh); navigator.serviceWorker?.removeEventListener("message", onPush); };
  }, [load]);

  const unread = unreadNotifications(items, lastRead);
  const visible = items.filter((item) => filter === "all" || item.kind === filter);
  const markRead = async () => {
    if (!user || !items[0]) return;
    const timestamp = items[0].createdAt;
    setMarking(true);
    const { error } = await supabase.from("notification_read_state").upsert({ user_id: user.id, last_read_at: timestamp });
    if (error) toast.error("Não foi possível marcar as notificações como lidas.");
    else setLastRead(timestamp);
    setMarking(false);
  };

  return <Popover open={open} onOpenChange={(value) => { setOpen(value); if (value) load(); }}>
    <PopoverTrigger asChild><Button variant="ghost" size="icon" aria-label="Notificações" title="Notificações" className="relative shrink-0 text-muted-foreground hover:text-foreground"><Bell className="h-5 w-5" />{unread > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary ring-2 ring-background" />}<span className="sr-only">{unread} não lidas</span></Button></PopoverTrigger>
    <PopoverContent align="end" sideOffset={12} className="fintech-theme w-[min(400px,calc(100vw-24px))] overflow-hidden rounded-lg border-border bg-card p-0 text-foreground shadow-card">
      <div className="flex items-center justify-between gap-3 px-5 pt-5"><div><h2 className="text-base font-semibold">Notificações</h2><p className="mt-1 text-xs text-muted-foreground">{unread ? `${unread} não lidas` : "Você está em dia"}</p></div><Button variant="ghost" size="icon" title="Marcar todas como lidas" aria-label="Marcar todas como lidas" onClick={markRead} disabled={!unread || marking}>{marking ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCheck className="h-4 w-4" />}</Button></div>
      <div className="mx-5 my-4 flex gap-1 rounded-lg bg-muted p-1" role="group" aria-label="Filtrar notificações">{([{ id: "all", label: "Todas" }, { id: "update", label: "Atualizações" }, { id: "sale", label: "Vendas" }] as const).map((tab) => <Button key={tab.id} variant="ghost" size="sm" aria-pressed={filter === tab.id} onClick={() => setFilter(tab.id)} className={`h-8 min-w-0 flex-1 px-2 text-xs ${filter === tab.id ? "bg-card text-foreground shadow-soft" : "text-muted-foreground"}`}>{tab.label}</Button>)}</div>
      <div className="max-h-[min(440px,55dvh)] overflow-y-auto border-t border-border">
        {loading ? <div className="flex justify-center p-10"><Loader2 aria-label="Carregando notificações" className="h-5 w-5 animate-spin text-primary" /></div> : error ? <div className="p-6 text-center"><p className="text-sm text-muted-foreground">Não foi possível carregar os avisos.</p><Button variant="ghost" size="sm" onClick={load} className="mt-3 gap-2"><RefreshCw className="h-4 w-4" />Tentar novamente</Button></div> : !visible.length ? <div className="px-6 py-10 text-center"><Bell className="mx-auto mb-3 h-7 w-7 text-muted-foreground/50" /><p className="text-sm font-medium">{filter === "update" ? "Nenhum comunicado por enquanto" : filter === "sale" ? "Nenhuma venda aprovada por enquanto" : "Nenhuma notificação por enquanto"}</p><p className="mt-2 text-xs text-muted-foreground">{filter === "update" ? "As novidades da KashPay aparecerão aqui." : "Seus próximos avisos aparecerão aqui."}</p></div> : visible.map((item) => <article key={item.id} className={`flex gap-3 border-b border-border px-5 py-4 last:border-0 ${Date.parse(item.createdAt) > Date.parse(lastRead) ? "bg-accent/40" : ""}`}><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">{item.kind === "sale" ? <ShoppingBag className="h-4 w-4" /> : <Megaphone className="h-4 w-4" />}</span><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2"><h3 className="break-words text-sm font-semibold">{item.title}</h3>{Date.parse(item.createdAt) > Date.parse(lastRead) && <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />}</div><p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">{item.message}</p><time className="mt-2 block text-[11px] text-muted-foreground">{new Date(item.createdAt).toLocaleString("pt-BR", { timeZone: "Africa/Maputo", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</time></div></article>)}
      </div>
      <div className="border-t border-border p-3"><Button variant="ghost" size="sm" className="w-full text-xs text-primary" onClick={() => { setOpen(false); navigate("/configuracoes?aba=notificacoes"); }}>Configurações de notificações</Button></div>
    </PopoverContent>
  </Popover>;
}