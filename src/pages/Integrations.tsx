import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { motion } from "framer-motion";
import { Webhook } from "lucide-react";
import { Button } from "@/components/ui/button";
import metaLogo from "@/assets/integrations/meta.svg.asset.json";
import gtmLogo from "@/assets/integrations/google-tag-manager.svg.asset.json";
import utmifyLogo from "@/assets/integrations/utmify.png.asset.json";
import tsembaLogo from "@/assets/integrations/tsemba.png.asset.json";
import webhookLogo from "@/assets/integrations/webhook.png.asset.json";

const integrationTypes = [
  { tipo: "meta_ads", label: "Meta Ads", desc: "Pixel por produto (Facebook & Conversion API)", logo: metaLogo.url, path: "/integracoes/meta" },
  { tipo: "gtm", label: "Google Tag Manager", desc: "Tags e eventos centralizados", logo: gtmLogo.url, path: "/integracoes/gtm" },
  { tipo: "utmify", label: "UTMify", desc: "Rastreamento de UTMs e campanhas", logo: utmifyLogo.url, path: "/integracoes/utmify" },
  { tipo: "webhook", label: "Webhook", desc: "URL por produto para eventos de venda", logo: webhookLogo.url, path: "/integracoes/webhook" },
  { tipo: "tsemba_sms", label: "Tsemba SMS", desc: "SMS automático ao comprador na venda", logo: tsembaLogo.url, path: "/integracoes/tsemba" },
];

const Integrations = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeMap, setActiveMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!user) return;
    supabase.from("integrations").select("tipo, ativo").eq("user_id", user.id).then(({ data }) => {
      const map: Record<string, boolean> = {};
      (data || []).forEach((d) => { map[d.tipo] = d.ativo; });
      setActiveMap((prev) => ({ ...prev, ...map }));
    });

    supabase.from("products").select("meta_pixel_id, webhook_url").eq("user_id", user.id).then(({ data }) => {
      const rows = (data as { meta_pixel_id: string | null; webhook_url: string | null }[]) || [];
      setActiveMap((prev) => ({
        ...prev,
        meta_ads: rows.some((r) => !!r.meta_pixel_id?.trim()),
        webhook: rows.some((r) => !!r.webhook_url?.trim()),
      }));
    });
  }, [user]);


  return (
    <DashboardLayout>
      <h1 className="text-lg font-semibold mb-6">Integrações</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {integrationTypes.map((item, i) => (
          <motion.div
            key={item.tipo}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Button
              variant="ghost"
              onClick={() => navigate(item.path)}
              className="block h-full w-full whitespace-normal rounded-lg border border-border/50 bg-card p-6 shadow-soft text-left hover:bg-card hover:border-primary/30 transition-colors"
            >
            <div className="flex items-center justify-between mb-4">
              <div className={`h-12 w-12 rounded-lg flex items-center justify-center overflow-hidden ${item.logo ? "" : "bg-primary/10 text-primary"}`}>
                {item.logo ? <img src={item.logo} alt={item.label} className="h-full w-full object-contain" /> : <Webhook className="h-5 w-5" />}
              </div>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${activeMap[item.tipo] ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                {activeMap[item.tipo] ? "Ativo" : "Inativo"}
              </span>
            </div>
            <h3 className="font-semibold mb-1">{item.label}</h3>
            <p className="text-sm text-muted-foreground">{item.desc}</p>
            </Button>
          </motion.div>
        ))}
      </div>
    </DashboardLayout>
  );
};

export default Integrations;
