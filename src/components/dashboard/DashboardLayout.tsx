import kashpayLogo from "@/assets/kashpay-logo.png";
import AppInstallNotify from "./AppInstallNotify";
import { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/hooks/use-theme";
import {
  LayoutDashboard, Package, Link2, Settings, LogOut,
  DollarSign, Menu, X, Moon, Sun, ShoppingCart, BarChart3, MessageSquare
} from "lucide-react";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
  { icon: Package, label: "Produtos", path: "/produtos" },
  { icon: ShoppingCart, label: "Vendas", path: "/vendas" },
  { icon: BarChart3, label: "Relatórios", path: "/relatorios" },
  { icon: MessageSquare, label: "Disparos SMS", path: "/disparos-sms" },
  { icon: Link2, label: "Integrações", path: "/integracoes" },
  { icon: DollarSign, label: "Finanças", path: "/financas" },
  { icon: Settings, label: "Configurações", path: "/configuracoes" },
];

const TIERS = [
  { label: "Bronze", min: 0, max: 100_000, bg: "bg-amber-100", color: "text-amber-700", icon: "🥉" },
  { label: "Prata", min: 100_000, max: 500_000, bg: "bg-slate-100", color: "text-slate-500", icon: "🥈" },
  { label: "Ouro", min: 500_000, max: 1_000_000, bg: "bg-yellow-100", color: "text-yellow-500", icon: "🥇" },
  { label: "Diamante", min: 1_000_000, max: 5_000_000, bg: "bg-cyan-100", color: "text-cyan-500", icon: "💎" },
  { label: "Elite", min: 5_000_000, max: 10_000_000, bg: "bg-purple-100", color: "text-purple-500", icon: "👑" },
];

function formatTierValue(v: number) {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(0)}M`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(0)}k`;
  return v.toString();
}

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userName, setUserName] = useState("");
  const { dark, toggle: toggleTheme } = useTheme();
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [avatarUrl, setAvatarUrl] = useState("");

  const metadataName = useMemo(() => {
    const rawName = user?.user_metadata?.nome;
    return typeof rawName === "string" ? rawName.trim() : "";
  }, [user]);

  useEffect(() => {
    if (!user) {
      setUserName("");
      setTotalRevenue(0);
      return;
    }

    setUserName(metadataName);
    let isCancelled = false;

    const load = async () => {
      const [{ data: profile }, { data: sales }] = await Promise.all([
        supabase.from("profiles").select("nome, avatar_url").eq("user_id", user.id).single(),
        supabase.from("sales").select("valor, status").eq("user_id", user.id).eq("status", "approved"),
      ]);

      if (isCancelled) return;

      const profileName = typeof profile?.nome === "string" ? profile.nome.trim() : "";
      if (profileName) setUserName(profileName);
      const profileAvatar = (profile as any)?.avatar_url || "";
      if (profileAvatar) setAvatarUrl(profileAvatar);
      setTotalRevenue((sales || []).reduce((a, s) => a + Number(s.valor), 0));
    };

    load();

    return () => {
      isCancelled = true;
    };
  }, [user, metadataName]);

  const { tier, progress } = useMemo(() => {
    const t = TIERS.find((item) => totalRevenue < item.max) || TIERS[TIERS.length - 1];
    const range = t.max - t.min;
    const p = Math.min(Math.max(((totalRevenue - t.min) / range) * 100, 0), 100);
    return { tier: t, progress: p };
  }, [totalRevenue]);

  const displayName = (userName || metadataName).trim();
  const firstName = displayName.split(/\s+/).filter(Boolean)[0] || "";

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="fintech-theme fintech-dashboard flex h-[100dvh] w-full overflow-hidden bg-muted/50 text-foreground">
      <aside id="dashboard-navigation" className={`
        fixed inset-y-0 left-0 z-50 w-60 bg-sidebar text-sidebar-foreground border-r border-sidebar-border transform transition-transform duration-200
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        lg:relative lg:translate-x-0 lg:shrink-0
      `}>
        <div className="flex h-20 items-center gap-2 px-6 border-b border-sidebar-border">
          <img src={kashpayLogo} alt="KashPay" className="h-8 w-8 rounded-lg" />
          <span className="font-bold text-lg text-sidebar-foreground">KashPay</span>
           <Button variant="ghost" size="icon" className="lg:hidden ml-auto" aria-label="Fechar menu" onClick={() => setSidebarOpen(false)}>
            <X className="h-5 w-5" />
           </Button>
        </div>

        <nav className="p-4 space-y-1">
          <p className="px-3 pb-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Seu negócio</p>
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + "/");
            return (
              <Button variant="ghost"
                key={item.label}
                onClick={() => {
                  navigate(item.path);
                  setSidebarOpen(false);
                }}
                className={`w-full justify-start flex items-center gap-3 px-3 h-10 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-sidebar-accent text-sidebar-primary"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Button>
            );
          })}
        </nav>

        <div className="absolute bottom-4 left-4 right-4">
          <Button variant="ghost"
            onClick={handleSignOut}
            className="w-full justify-start flex items-center gap-3 px-3 h-10 rounded-lg text-sm text-sidebar-foreground/50 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Sair
          </Button>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-foreground/20 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="z-30 flex min-h-20 shrink-0 items-center justify-between gap-1 border-b border-border bg-background px-2 pt-[env(safe-area-inset-top)] sm:px-6">
          <div className="flex min-w-0 items-center gap-1 sm:gap-3">
            <Button variant="ghost" size="icon" className="lg:hidden shrink-0" aria-label="Abrir menu" aria-controls="dashboard-navigation" aria-expanded={sidebarOpen} title="Abrir menu" onClick={() => setSidebarOpen(true)}>
              <Menu className="h-5 w-5" />
            </Button>
            <span className="truncate text-sm font-semibold">
              {firstName ? (
                <>
                  Olá, <span className="capitalize">{firstName}</span>
                </>
              ) : (
                "Olá"
              )}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-3">
            <AppInstallNotify />
            <Button variant="ghost" size="icon"
              onClick={toggleTheme}
              className="text-muted-foreground hover:text-foreground"
              aria-label={dark ? "Modo claro" : "Modo escuro"}
              title={dark ? "Modo claro" : "Modo escuro"}
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <div className={`hidden md:flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold bg-accent text-accent-foreground`}>
              <span>{tier.icon}</span>
              {tier.label}
              <span className="font-normal opacity-70">MT {formatTierValue(tier.min)} – {formatTierValue(tier.max)}</span>
            </div>
            <div className="hidden w-24 xl:block">
              <Progress value={progress} className="h-2" />
            </div>
            <Button variant="default" size="icon" aria-label="Abrir perfil" title="Abrir perfil" onClick={() => navigate("/configuracoes")} className="h-10 w-10 shrink-0 rounded-full font-bold text-xs uppercase overflow-hidden">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
              ) : (
                firstName.slice(0, 2).toUpperCase() || "U"
              )}
            </Button>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-7 lg:p-9">{children}</div>
      </main>
    </div>
  );
};

export default DashboardLayout;
