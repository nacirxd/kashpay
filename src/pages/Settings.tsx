import { useEffect, useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Save, Lock, Camera, UserRound, Palette, ShieldCheck, Sun, Moon, Check, Loader2, Mail, Wallet } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";
import { useSearchParams } from "react-router-dom";
import AppInstallNotify from "@/components/dashboard/AppInstallNotify";
import { Bell, BellRing, Megaphone, Smartphone } from "lucide-react";
import "@/components/dashboard/settings.css";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const Settings = () => {
  const { user } = useAuth();
  const { dark, setDark } = useTheme();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<"profile" | "appearance" | "security" | "notifications">(searchParams.get("aba") === "notificacoes" ? "notifications" : "profile");
  useEffect(() => { if (searchParams.get("aba") === "notificacoes") setActiveTab("notifications"); }, [searchParams]);
  const [nome, setNome] = useState("");
  const [sobrenome, setSobrenome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [currency, setCurrency] = useState<"MZN" | "AOA">("MZN");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwLoading, setPwLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("user_id", user.id).single().then(({ data }) => {
      if (data) {
        const fullName = (data.nome || "").trim();
        const [firstName = "", ...restName] = fullName.split(/\s+/).filter(Boolean);
        setNome(firstName);
        setSobrenome(restName.join(" "));
        setEmail(data.email);
        setTelefone(data.telefone || "");
        setCurrency(((data as any).currency as "MZN" | "AOA") || "MZN");
        setAvatarUrl((data as any).avatar_url || "");
      }
    });
  }, [user]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Selecione um ficheiro de imagem.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("A imagem deve ter no máximo 2MB.");
      return;
    }

    setUploadingAvatar(true);
    const ext = file.name.split(".").pop();
    const path = `${user.id}/avatar.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(path, file, { upsert: true });

    if (uploadError) {
      toast.error("Erro ao enviar imagem.");
      setUploadingAvatar(false);
      return;
    }

    const { data: urlData } = supabase.storage.from("product-images").getPublicUrl(path);
    const publicUrl = urlData.publicUrl + "?t=" + Date.now();

    await supabase.from("profiles").update({ avatar_url: publicUrl } as any).eq("user_id", user.id);
    setAvatarUrl(publicUrl);
    setUploadingAvatar(false);
    toast.success("Foto atualizada!");
  };

  const handleSave = async () => {
    if (!user) return;

    const trimmedNome = nome.trim();
    const trimmedSobrenome = sobrenome.trim();
    const trimmedTelefone = telefone.trim();
    const fullName = [trimmedNome, trimmedSobrenome].filter(Boolean).join(" ");

    if (!trimmedNome) { toast.error("Informe o nome."); return; }
    if (!trimmedSobrenome) { toast.error("Informe o sobrenome."); return; }

    setLoading(true);

    const { error: profileError } = await supabase
      .from("profiles")
      .update({ nome: fullName, telefone: trimmedTelefone, currency } as any)
      .eq("user_id", user.id);

    if (profileError) { toast.error(profileError.message); setLoading(false); return; }

    const { error: authError } = await supabase.auth.updateUser({ data: { nome: fullName } });

    if (authError) {
      toast.error(authError.message);
    } else {
      setNome(trimmedNome);
      setSobrenome(trimmedSobrenome);
      setTelefone(trimmedTelefone);
      toast.success("Configurações salvas!");
    }
    setLoading(false);
  };

  const handlePasswordChange = async () => {
    if (newPassword.length < 6) { toast.error("A senha deve ter pelo menos 6 caracteres."); return; }
    if (newPassword !== confirmPassword) { toast.error("As senhas não coincidem."); return; }
    setPwLoading(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) toast.error(error.message);
    else { toast.success("Senha alterada com sucesso!"); setNewPassword(""); setConfirmPassword(""); }
    setPwLoading(false);
  };

  const initials = [nome, sobrenome].filter(Boolean).map((n) => n[0]).join("").toUpperCase() || "U";

  return (
    <DashboardLayout>
      <div className="kp-settings">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase text-primary">Minha conta</p>
            <h1 className="text-3xl font-semibold sm:text-4xl">Configurações</h1>
            <p className="mt-3 text-sm text-muted-foreground">Seu perfil. Seu estilo. Sua KashPay.</p>
          </div>
          <div className="hidden h-14 w-14 items-center justify-center rounded-lg border border-border bg-card text-primary sm:flex"><ShieldCheck className="h-6 w-6" /></div>
        </div>

        <div className="settings-tabs" role="tablist" aria-label="Configurações da conta">
          {([
            { id: "profile", label: "Meu perfil", icon: UserRound },
            { id: "appearance", label: "Aparência", icon: Palette },
            { id: "security", label: "Segurança", icon: ShieldCheck },
            { id: "notifications", label: "Notificações", icon: Bell },
          ] as const).map((tab, index) => (
            <Button key={tab.id} id={`settings-tab-${tab.id}`} role="tab" variant="ghost" aria-selected={activeTab === tab.id} aria-controls={`settings-panel-${tab.id}`} tabIndex={activeTab === tab.id ? 0 : -1} className="settings-tab gap-2" onClick={() => setActiveTab(tab.id)} onKeyDown={(event) => {
              if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
              event.preventDefault();
              const ids = ["profile", "appearance", "security", "notifications"] as const;
              const next = ids[(index + (event.key === "ArrowRight" ? 1 : 3)) % 4];
              setActiveTab(next);
              document.getElementById(`settings-tab-${next}`)?.focus();
            }}>
              <tab.icon className="h-4 w-4" />{tab.label}
            </Button>
          ))}
        </div>

        <div role="tabpanel" id={`settings-panel-${activeTab}`} aria-labelledby={`settings-tab-${activeTab}`}>
          {activeTab === "notifications" && <section className="max-w-3xl">
            <div className="settings-section-title"><Bell /><div><h2 className="text-lg font-semibold">Sempre por dentro</h2><p className="mt-1 text-sm text-muted-foreground">Vendas e novidades da KashPay.</p></div></div>
            <div className="flex flex-col gap-5 border-b border-border py-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex gap-4"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground"><BellRing className="h-5 w-5" /></span><div><h3 className="text-sm font-semibold">Notificações de vendas</h3><p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">Receba um aviso neste dispositivo quando uma venda for aprovada.</p></div></div>
              <div className="flex shrink-0 flex-wrap items-center gap-2"><AppInstallNotify settings controls="notifications" /></div>
            </div>
            <div className="flex flex-col gap-5 border-b border-border py-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex gap-4"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground"><Smartphone className="h-5 w-5" /></span><div><h3 className="text-sm font-semibold">App KashPay</h3><p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">No Safari: Partilhar → Adicionar ao ecrã principal.</p></div></div>
              <div className="shrink-0"><AppInstallNotify settings controls="install" /></div>
            </div>
            <div className="flex items-start gap-4 py-6"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"><Megaphone className="h-5 w-5" /></span><div><div className="flex flex-wrap items-center gap-3"><h3 className="text-sm font-semibold">Atualizações da KashPay</h3><span className="rounded-full bg-accent px-2 py-1 text-[11px] font-medium text-accent-foreground">No painel</span></div><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Comunicados e novidades enviados pelo administrador aparecem no sino de notificações.</p></div></div>
          </section>}
          {activeTab === "profile" && (
            <div className="settings-grid">
              <form className="settings-form" onSubmit={(event) => { event.preventDefault(); handleSave(); }}>
                <div className="settings-section-title"><UserRound /><div><h2 className="text-lg font-semibold">Dados pessoais</h2><p className="mt-1 text-sm text-muted-foreground">Informações da sua conta KashPay.</p></div></div>
                <div className="mb-8 flex items-center gap-4">
                  <Button type="button" variant="ghost" onClick={() => fileInputRef.current?.click()} aria-label="Alterar foto de perfil" title="Alterar foto de perfil" className="group relative h-20 w-20 shrink-0 overflow-hidden rounded-full bg-accent p-0 ring-1 ring-border hover:ring-primary" disabled={uploadingAvatar}>
                    {avatarUrl ? <img src={avatarUrl} alt="Foto de perfil" className="h-full w-full object-cover" /> : <span className="text-2xl font-semibold text-accent-foreground">{initials}</span>}
                    <span className="absolute inset-0 flex items-center justify-center bg-foreground/40 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                      {uploadingAvatar ? <Loader2 className="h-5 w-5 animate-spin text-background" /> : <Camera className="h-5 w-5 text-background" />}
                    </span>
                  </Button>
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                  <div><Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} disabled={uploadingAvatar}><Camera className="mr-2 h-4 w-4" />{uploadingAvatar ? "Enviando…" : "Alterar foto"}</Button><p className="mt-2 text-xs text-muted-foreground">JPG ou PNG · Até 2 MB</p></div>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2"><Label htmlFor="settings-name">Nome</Label><Input id="settings-name" autoComplete="given-name" value={nome} onChange={(e) => setNome(e.target.value)} /></div>
                  <div className="space-y-2"><Label htmlFor="settings-surname">Sobrenome</Label><Input id="settings-surname" autoComplete="family-name" value={sobrenome} onChange={(e) => setSobrenome(e.target.value)} /></div>
                  <div className="space-y-2 sm:col-span-2"><Label htmlFor="settings-email">Email</Label><div className="relative"><Mail className="absolute left-3 top-4 h-4 w-4 text-muted-foreground" /><Input id="settings-email" value={email} disabled className="pl-10 text-muted-foreground" /></div></div>
                  <div className="space-y-2 sm:col-span-2"><Label htmlFor="settings-phone">Telefone</Label><Input id="settings-phone" autoComplete="tel" type="tel" value={telefone} onChange={(e) => setTelefone(e.target.value)} placeholder="+258 84 000 0000" /></div>
                  <div className="space-y-2 sm:col-span-2"><Label htmlFor="settings-currency">Moeda das vendas</Label><Select value={currency} onValueChange={(v) => setCurrency(v as "MZN" | "AOA")}><SelectTrigger id="settings-currency"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="MZN">🇲🇿 Metical (MZN)</SelectItem><SelectItem value="AOA">🇦🇴 Kwanza (AOA)</SelectItem></SelectContent></Select></div>
                </div>
                <div className="settings-form-footer"><Button type="submit" disabled={loading} className="gap-2">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{loading ? "Salvando…" : "Salvar alterações"}</Button></div>
              </form>
              <aside className="settings-identity">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-accent text-accent-foreground"><Wallet className="h-6 w-6" /></div>
                <p className="text-xs font-medium text-muted-foreground">Seu perfil KashPay</p>
                <h3 className="mt-2 break-words text-xl font-semibold">{[nome, sobrenome].filter(Boolean).join(" ") || "Minha conta"}</h3>
                <p className="mt-2 break-all text-sm text-muted-foreground">{email}</p>
                <div className="mt-6 border-t border-border pt-5"><p className="text-xs text-muted-foreground">Moeda das vendas</p><p className="mt-2 text-sm font-semibold">{currency === "MZN" ? "Metical · MZN" : "Kwanza · AOA"}</p><p className="mt-2 text-xs leading-relaxed text-muted-foreground">{currency === "MZN" ? "M-Pesa e e-Mola" : "Multicaixa Express e Referência"}</p></div>
              </aside>
            </div>
          )}

          {activeTab === "appearance" && (
            <section>
              <div className="settings-section-title"><Palette /><div><h2 className="text-lg font-semibold">Do seu jeito</h2><p className="mt-1 text-sm text-muted-foreground">Escolha a aparência do seu painel.</p></div></div>
              <div className="theme-options" role="radiogroup" aria-label="Tema do painel">
                {([{ value: false, label: "Modo claro", icon: Sun, className: "theme-screen-light" }, { value: true, label: "Modo escuro", icon: Moon, className: "theme-screen-dark" }]).map((option) => (
                  <Button key={option.label} variant="outline" role="radio" aria-checked={dark === option.value} onClick={() => setDark(option.value)} className="theme-option" onKeyDown={(event) => {
                    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
                      event.preventDefault(); setDark(!option.value);
                      const target = event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`[aria-checked="${dark === option.value ? "false" : "true"}"]`);
                      target?.focus();
                    }
                  }}>
                    <div className={`theme-screen ${option.className}`} aria-hidden="true"><aside><Wallet className="mb-2 h-4 w-4 text-primary" /><span /><span /><span /><span /></aside><div className="theme-screen-main"><span /><div className="theme-screen-stats"><i /><i /><i /></div><div className="theme-screen-chart"><i /><i /><i /><i /><i /><i /><i /></div></div></div>
                    <span className="flex items-center justify-between px-1 pb-1"><span className="flex items-center gap-2 text-sm font-semibold"><option.icon className="h-4 w-4" />{option.label}</span><span className={`flex h-5 w-5 items-center justify-center rounded-full border ${dark === option.value ? "border-primary bg-primary text-primary-foreground" : "border-input"}`}>{dark === option.value && <Check className="h-3 w-3" />}</span></span>
                  </Button>
                ))}
              </div>
              <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground"><Check className="h-4 w-4 text-primary" />Preferência salva automaticamente neste dispositivo.</p>
            </section>
          )}

          {activeTab === "security" && (
            <div className="settings-grid">
              <form className="settings-form" onSubmit={(event) => { event.preventDefault(); handlePasswordChange(); }}>
                <div className="settings-section-title"><Lock /><div><h2 className="text-lg font-semibold">Alterar senha</h2><p className="mt-1 text-sm text-muted-foreground">Mantenha sua conta protegida.</p></div></div>
                <div className="space-y-5"><div className="space-y-2"><Label htmlFor="settings-password">Nova senha</Label><Input id="settings-password" type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="••••••••" /></div><div className="space-y-2"><Label htmlFor="settings-confirm-password">Confirmar senha</Label><Input id="settings-confirm-password" type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="••••••••" /></div></div>
                <div className="settings-form-footer"><Button type="submit" disabled={pwLoading} className="gap-2">{pwLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}{pwLoading ? "Alterando…" : "Alterar senha"}</Button></div>
              </form>
              <aside className="settings-identity"><ShieldCheck className="mb-5 h-8 w-8 text-primary" /><h3 className="text-base font-semibold">Uma senha só sua</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">Use pelo menos 6 caracteres. Combine letras, números e símbolos e evite senhas usadas em outras contas.</p></aside>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Settings;
