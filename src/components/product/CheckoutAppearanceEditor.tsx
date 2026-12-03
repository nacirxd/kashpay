import { useRef, useState } from "react";
import { ImagePlus, Loader2, Palette, Bell, Trash2, Smartphone, Monitor } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { toast } from "sonner";
import { ActivityFace } from "@/components/checkout/CheckoutActivity";
import { namesFor, type CheckoutAppearance } from "@/lib/checkoutAppearance";
import "@/components/checkout/appearance.css";

const themes = [{ key: "original", label: "Original" }, { key: "emerald", label: "Esmeralda" }, { key: "ruby", label: "Rubi" }, { key: "ocean", label: "Oceano" }] as const;
export default function CheckoutAppearanceEditor({ value, onChange, userId, productName, price, onUploadingChange }: {
  value: CheckoutAppearance; onChange: (value: CheckoutAppearance) => void;
  userId: string; productName: string; price: string; onUploadingChange: (uploading: boolean) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [mobile, setMobile] = useState(true);
  const patch = (changes: Partial<CheckoutAppearance>) => onChange({ ...value, ...changes });
  const bannerUrl = value.banner ? supabase.storage.from("product-images").getPublicUrl(value.banner).data.publicUrl : "";
  const pool = namesFor(value);
  const upload = async (file?: File) => {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      toast.error("Escolha uma imagem JPG, PNG ou WebP de até 5 MB."); return;
    }
    setUploading(true); onUploadingChange(true);
    try {
      const path = `${userId}/checkout-${crypto.randomUUID()}.${file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1]}`;
      const { error } = await supabase.storage.from("product-images").upload(path, file);
      if (error) throw error;
      patch({ banner: path }); toast.success("Banner enviado. Salve o produto para aplicar.");
    } catch { toast.error("Não foi possível enviar o banner. Tente novamente."); }
    finally { setUploading(false); onUploadingChange(false); if (fileRef.current) fileRef.current.value = ""; }
  };
  return <section className="grid items-start gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,360px)]">
    <div className="flex items-center gap-3"><div className="rounded-lg bg-primary/10 p-2.5 text-primary"><Palette className="h-5 w-5" /></div><div><h2 className="text-lg font-semibold">Aparência do checkout</h2><p className="text-sm text-muted-foreground">Identidade visual e avisos do produto</p></div></div>
    <div className="space-y-6 lg:col-start-1">
    <div className="space-y-3"><Label>Cor do checkout</Label><div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{themes.map(t => <Button key={t.key} type="button" variant="outline" onClick={() => patch({ theme: t.key })} aria-pressed={value.theme === t.key} className={`kp-checkout-appearance gap-2 ${value.theme === t.key ? "border-primary ring-1 ring-primary" : ""}`} data-theme={t.key}><span className="h-3 w-3 rounded-full bg-primary" />{t.label}</Button>)}</div></div>
    <div className="space-y-3"><Label>Banner do checkout</Label>
      {bannerUrl ? <div className="relative overflow-hidden rounded-lg border border-border"><img src={bannerUrl} alt={value.bannerAlt || "Banner do checkout"} className="max-h-56 w-full object-contain" /><Button type="button" variant="destructive" size="icon" aria-label="Remover banner" className="absolute right-2 top-2" onClick={() => patch({ banner: "" })}><Trash2 className="h-4 w-4" /></Button></div> : <Button type="button" variant="outline" className="h-28 w-full flex-col gap-2 border-dashed bg-muted/30" disabled={uploading} onClick={() => fileRef.current?.click()}>{uploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <ImagePlus className="h-6 w-6 text-primary" />}Adicionar banner</Button>}
      {bannerUrl && <Button type="button" variant="outline" disabled={uploading} onClick={() => fileRef.current?.click()}><ImagePlus className="mr-2 h-4 w-4" />Trocar banner</Button>}
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" aria-label="Arquivo do banner" onChange={e => void upload(e.target.files?.[0])} />
      <p className="text-xs text-muted-foreground">JPG, PNG ou WebP · até 5 MB · recomendado 1200 × 400 px</p>
      <Label htmlFor="banner-alt">Descrição da imagem</Label><Input id="banner-alt" value={value.bannerAlt} maxLength={160} onChange={e => patch({ bannerAlt: e.target.value })} placeholder="Ex.: Banner do curso" />
    </div>
    <div className="flex items-center justify-between gap-4 border-t border-border pt-5"><div className="flex items-center gap-3"><Bell className="h-5 w-5 text-primary" /><div><Label htmlFor="popup-enabled">Pop-ups demonstrativos</Label><p className="mt-1 text-xs text-muted-foreground">Nomes fictícios; não representam compras ou visitas reais.</p></div></div><Switch id="popup-enabled" checked={value.popupEnabled} onCheckedChange={v => patch({ popupEnabled: v })} /></div>
    {value.popupEnabled && <div className="space-y-5">
      <div className="space-y-2"><Label htmlFor="popup-message">Mensagem do aviso</Label><Textarea id="popup-message" value={value.message} maxLength={160} onChange={e => patch({ message: e.target.value })} /><div className="flex flex-wrap gap-2">{["{nome} comprou {produto}", "{nome} acessou {produto}", "{nome} está conhecendo {produto}"].map(message => <Button key={message} type="button" variant="outline" size="sm" onClick={() => patch({ message })}>{message.includes("comprou") ? "Comprou" : message.includes("acessou") ? "Acessou" : "Conhecendo"}</Button>)}</div><p className="text-xs text-muted-foreground">Variáveis: {"{nome}"} e {"{produto}"} · os avisos sempre exibem “Demonstração”.</p></div>
      <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label>Origem dos nomes</Label><Select value={value.country} onValueChange={v => patch({ country: v as CheckoutAppearance["country"] })}><SelectTrigger aria-label="Origem dos nomes"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="mz">Moçambique</SelectItem><SelectItem value="za">África do Sul</SelectItem></SelectContent></Select></div><div className="space-y-2"><Label>Nomes</Label><Select value={value.gender} onValueChange={v => patch({ gender: v as CheckoutAppearance["gender"] })}><SelectTrigger aria-label="Seleção de nomes"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Femininos e masculinos</SelectItem><SelectItem value="female">Femininos</SelectItem><SelectItem value="male">Masculinos</SelectItem></SelectContent></Select></div></div>
      <details className="rounded-lg border border-border p-3 text-sm"><summary className="cursor-pointer font-medium">Biblioteca de nomes · {pool.length}</summary><p className="mt-3 max-h-32 overflow-y-auto text-xs leading-6 text-muted-foreground">{pool.join(" · ")}</p></details>
      <div className="grid grid-cols-2 gap-4">{[{ key: "delay", label: "Primeiro aviso (segundos)", max: 300 }, { key: "interval", label: "Pausa entre avisos (segundos)", max: 300 }, { key: "duration", label: "Tempo visível (segundos)", max: 30 }, { key: "limit", label: "Quantidade de avisos", max: 20 }].map(field => <div key={field.key} className="space-y-2"><Label htmlFor={`popup-${field.key}`}>{field.label}</Label><Input id={`popup-${field.key}`} type="number" min={1} max={field.max} required value={value[field.key as "delay" | "interval" | "duration" | "limit"]} onChange={e => patch({ [field.key]: Number(e.target.value) })} /></div>)}</div>
      <div className="space-y-2"><Label>Posição do aviso</Label><Select value={value.position} onValueChange={v => patch({ position: v as CheckoutAppearance["position"] })}><SelectTrigger aria-label="Posição do aviso"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="left">Inferior esquerdo</SelectItem><SelectItem value="right">Inferior direito</SelectItem></SelectContent></Select></div>
    </div>}
    </div>
    <div className="space-y-3 border-t border-border pt-5 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:border-t-0 lg:pt-0"><div className="flex items-center justify-between"><h3 className="text-sm font-semibold">Prévia</h3><div className="flex gap-1"><Button type="button" variant={mobile ? "secondary" : "ghost"} size="icon" aria-label="Prévia no celular" onClick={() => setMobile(true)}><Smartphone className="h-4 w-4" /></Button><Button type="button" variant={!mobile ? "secondary" : "ghost"} size="icon" aria-label="Prévia no computador" onClick={() => setMobile(false)}><Monitor className="h-4 w-4" /></Button></div></div>
      <div className={`kp-checkout-appearance mx-auto space-y-4 rounded-lg border border-border bg-muted p-4 text-foreground ${mobile ? "max-w-sm" : "w-full"}`} data-theme={value.theme}>
        <div className="overflow-hidden rounded-lg bg-card shadow-soft">{bannerUrl && <img src={bannerUrl} alt={value.bannerAlt || "Banner"} className="h-auto w-full" />}<div className="space-y-3 p-4"><p className="text-xs font-medium text-primary">Compra segura</p><p className="break-words font-semibold">{productName || "Seu produto"}</p><p className="text-lg font-bold text-primary">{price}</p><div className="h-9 rounded-md border border-input bg-background" /><div className="h-9 rounded-md border border-input bg-background" /><div className="rounded-md bg-primary p-2 text-center text-sm font-medium text-primary-foreground">Comprar agora</div></div></div>
        {value.popupEnabled && <ActivityFace settings={value} name={pool[0]} product={productName || "seu produto"} />}
      </div>
    </div>
  </section>;
}