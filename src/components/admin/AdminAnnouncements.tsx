import { useCallback, useEffect, useState } from "react";
import { Bell, Send, Trash2, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAdmin } from "@/contexts/AdminContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { validateAnnouncement } from "../../../supabase/functions/_shared/announcementValidation";

interface Announcement { id: string; title: string; message: string; created_at: string }

export default function AdminAnnouncements() {
  const { sessionToken } = useAdmin();
  const [items, setItems] = useState<Announcement[]>([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const request = useCallback(async (body: Record<string, unknown>) => {
    const { data, error } = await supabase.functions.invoke("admin-announcements", { body: { ...body, session_token: sessionToken } });
    if (error || data?.error) throw new Error("Não foi possível concluir. Verifique sua sessão e tente novamente.");
    return data;
  }, [sessionToken]);
  const load = useCallback(async () => {
    setLoading(true); setError(false);
    try { setItems((await request({ action: "list" })).announcements || []); }
    catch { setError(true); }
    finally { setLoading(false); }
  }, [request]);
  useEffect(() => { load(); }, [load]);

  return <section className="fintech-theme mb-8 max-w-3xl rounded-lg border border-border bg-card p-5 text-foreground sm:p-6">
    <div className="mb-6 flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground"><Bell className="h-5 w-5" /></span><div><h2 className="text-lg font-semibold">Comunicados KashPay</h2><p className="text-sm text-muted-foreground">Atualizações para todos os vendedores, no sino do painel.</p></div></div>
    <form className="space-y-4" onSubmit={async (event) => {
      event.preventDefault();
      const value = validateAnnouncement({ title, message });
      if (!value) { toast.error("Preencha o título e a mensagem."); return; }
      setSaving(true);
      try { const data = await request({ action: "publish", ...value }); setItems((previous) => [data.announcement, ...previous]); setTitle(""); setMessage(""); toast.success("Comunicado publicado para os vendedores!"); }
      catch (e) { toast.error(e instanceof Error ? e.message : "Não foi possível publicar."); }
      finally { setSaving(false); }
    }}>
      <div className="space-y-2"><Label htmlFor="announcement-title">Título</Label><Input id="announcement-title" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} required placeholder="Título do comunicado" /></div>
      <div className="space-y-2"><Label htmlFor="announcement-message">Mensagem</Label><Textarea id="announcement-message" value={message} onChange={(event) => setMessage(event.target.value)} maxLength={2000} required rows={4} placeholder="Escreva sua atualização" /><p className="text-right text-xs text-muted-foreground">{message.length}/2.000</p></div>
      <Button type="submit" disabled={saving} className="gap-2">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}{saving ? "Publicando…" : "Publicar comunicado"}</Button>
    </form>
    <div className="mt-6 border-t border-border pt-5"><h3 className="mb-4 text-sm font-semibold">Últimos comunicados</h3>
      {loading ? <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /> : error ? <div><p className="text-sm text-muted-foreground">Não foi possível carregar os comunicados.</p><Button variant="ghost" onClick={load}>Tentar novamente</Button></div> : !items.length ? <p className="text-sm text-muted-foreground">Nenhum comunicado publicado.</p> : <div className="max-h-96 overflow-y-auto">{items.map((item) => <article key={item.id} className="flex gap-4 border-b border-border py-4 last:border-0"><div className="min-w-0 flex-1"><h4 className="break-words text-sm font-semibold">{item.title}</h4><p className="mt-2 whitespace-pre-wrap break-words text-sm text-muted-foreground">{item.message}</p><time className="mt-2 block text-xs text-muted-foreground">{new Date(item.created_at).toLocaleString("pt-BR", { timeZone: "Africa/Maputo" })}</time></div><Button variant="ghost" size="icon" title="Excluir comunicado" aria-label={`Excluir ${item.title}`} disabled={deleting === item.id} className="shrink-0 text-destructive" onClick={async () => { if (!window.confirm("Excluir este comunicado para todos os vendedores?")) return; setDeleting(item.id); try { await request({ action: "delete", id: item.id }); setItems((previous) => previous.filter((entry) => entry.id !== item.id)); toast.success("Comunicado excluído."); } catch { toast.error("Não foi possível excluir."); } finally { setDeleting(null); } }}>{deleting === item.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}</Button></article>)}</div>}
    </div>
  </section>;
}