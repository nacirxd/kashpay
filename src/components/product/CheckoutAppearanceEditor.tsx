import { useRef, useState } from "react";
import { ImagePlus, Loader2, Palette, Trash2, Smartphone, Monitor } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { appearanceStyle, type CheckoutAppearance } from "@/lib/checkoutAppearance";
import "@/components/checkout/appearance.css";
import CheckoutPreview from "@/components/product/CheckoutPreview";

const themes = [{ key: "original", label: "Original" }, { key: "emerald", label: "Esmeralda" }, { key: "ruby", label: "Rubi" }, { key: "ocean", label: "Oceano" }] as const;
export default function CheckoutAppearanceEditor({ value, onChange, userId, productName, price, onUploadingChange, description, imageUrl, currency, paymentMethods }: {
  value: CheckoutAppearance; onChange: (value: CheckoutAppearance) => void;
  userId: string; productName: string; price: string; onUploadingChange: (uploading: boolean) => void;
  description: string; imageUrl: string; currency: "MZN" | "AOA"; paymentMethods: string[];
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [mobile, setMobile] = useState(true);
  const patch = (changes: Partial<CheckoutAppearance>) => onChange({ ...value, ...changes });
  const bannerUrl = value.banner ? supabase.storage.from("product-images").getPublicUrl(value.banner).data.publicUrl : "";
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
    <div className="flex items-center gap-3"><div className="rounded-lg bg-primary/10 p-2.5 text-primary"><Palette className="h-5 w-5" /></div><div><h2 className="text-lg font-semibold">Aparência do checkout</h2><p className="text-sm text-muted-foreground">Identidade visual do produto</p></div></div>
    <div className="space-y-6 lg:col-start-1">
    <div className="space-y-3"><Label>Cor do checkout</Label><div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{themes.map(t => <Button key={t.key} type="button" variant="outline" onClick={() => patch({ theme: t.key })} aria-pressed={value.theme === t.key} className={`kp-checkout-appearance gap-2 ${value.theme === t.key ? "border-primary ring-1 ring-primary" : ""}`} data-theme={t.key}><span className="h-3 w-3 rounded-full bg-primary" />{t.label}</Button>)}</div>
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-3">
        <label htmlFor="custom-color" className="relative h-10 w-10 shrink-0 cursor-pointer overflow-hidden rounded-full border border-border shadow-sm" style={{ background: value.color }}><input id="custom-color" type="color" value={value.color} onChange={e => patch({ theme: "custom", color: e.target.value })} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" aria-label="Escolher qualquer cor" /></label>
        <div className="min-w-0 flex-1"><p className="text-sm font-medium">Qualquer cor</p><p className="text-xs text-muted-foreground">Toque no círculo para escolher ou digite o código</p></div>
        <Input key={value.color} defaultValue={value.color} maxLength={7} className="w-28 font-mono uppercase" aria-label="Código da cor" onChange={e => { const c = e.target.value.trim(); if (/^#[0-9a-f]{6}$/i.test(c)) patch({ theme: "custom", color: c.toLowerCase() }); }} />
        {value.theme === "custom" && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">Em uso</span>}
      </div>
      <div className="flex flex-wrap gap-2">{["#16a34a", "#0d9488", "#0284c7", "#2563eb", "#4f46e5", "#7c3aed", "#c026d3", "#db2777", "#e11d48", "#dc2626", "#ea580c", "#d97706", "#ca8a04", "#65a30d", "#0f172a", "#57534e"].map(c => <button key={c} type="button" onClick={() => patch({ theme: "custom", color: c })} aria-label={`Cor ${c}`} className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 ${value.theme === "custom" && value.color === c ? "border-foreground" : "border-transparent"}`} style={{ background: c }} />)}</div>
    </div>
    <div className="space-y-3"><Label>Banner do checkout</Label>
      {bannerUrl ? <div className="relative overflow-hidden rounded-lg border border-border"><img src={bannerUrl} alt={value.bannerAlt || "Banner do checkout"} className="max-h-56 w-full object-contain" /><Button type="button" variant="destructive" size="icon" aria-label="Remover banner" className="absolute right-2 top-2" onClick={() => patch({ banner: "" })}><Trash2 className="h-4 w-4" /></Button></div> : <Button type="button" variant="outline" className="h-28 w-full flex-col gap-2 border-dashed bg-muted/30" disabled={uploading} onClick={() => fileRef.current?.click()}>{uploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <ImagePlus className="h-6 w-6 text-primary" />}Adicionar banner</Button>}
      {bannerUrl && <Button type="button" variant="outline" disabled={uploading} onClick={() => fileRef.current?.click()}><ImagePlus className="mr-2 h-4 w-4" />Trocar banner</Button>}
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" aria-label="Arquivo do banner" onChange={e => void upload(e.target.files?.[0])} />
      <p className="text-xs text-muted-foreground">JPG, PNG ou WebP · até 5 MB · recomendado 1200 × 400 px</p>
      <Label htmlFor="banner-alt">Descrição da imagem</Label><Input id="banner-alt" value={value.bannerAlt} maxLength={160} onChange={e => patch({ bannerAlt: e.target.value })} placeholder="Ex.: Banner do curso" />
    </div>
    </div>
    <div className="space-y-3 border-t border-border pt-5 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:border-t-0 lg:pt-0"><div className="flex items-center justify-between"><h3 className="text-sm font-semibold">Prévia</h3><div className="flex gap-1"><Button type="button" variant={mobile ? "secondary" : "ghost"} size="icon" aria-label="Prévia no celular" onClick={() => setMobile(true)}><Smartphone className="h-4 w-4" /></Button><Button type="button" variant={!mobile ? "secondary" : "ghost"} size="icon" aria-label="Prévia no computador" onClick={() => setMobile(false)}><Monitor className="h-4 w-4" /></Button></div></div>
      <div className={`mx-auto max-h-[75vh] overflow-y-auto rounded-lg border border-border ${mobile ? "max-w-sm" : "w-full"}`}>
        <CheckoutPreview theme={value.theme} style={appearanceStyle(value)} bannerUrl={bannerUrl} bannerAlt={value.bannerAlt} name={productName} description={description} imageUrl={imageUrl} price={price} currency={currency} paymentMethods={paymentMethods} />
      </div>
    </div>
  </section>;
}