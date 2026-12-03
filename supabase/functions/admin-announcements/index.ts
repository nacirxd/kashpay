import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { validateAnnouncement } from "../_shared/announcementValidation.ts";

const headers = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Content-Type": "application/json" };
const response = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") return response({ error: "Método não permitido." }, 405);
  try {
    const body = await req.json();
    if (typeof body.session_token !== "string" || !body.session_token) return response({ error: "Sessão inválida." }, 401);
    const url = Deno.env.get("SUPABASE_URL");
    const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !key) return response({ error: "Serviço indisponível." }, 503);
    const admin = createClient(url, key);
    const { data: session, error: sessionError } = await admin.from("admin_sessions").select("id").eq("session_token", body.session_token).gt("expires_at", new Date().toISOString()).maybeSingle();
    if (sessionError || !session) return response({ error: "Sessão inválida." }, 401);

    if (body.action === "list") {
      const { data, error } = await admin.from("platform_announcements").select("*").order("created_at", { ascending: false }).limit(50);
      if (error) throw error;
      return response({ announcements: data });
    }
    if (body.action === "publish") {
      const value = validateAnnouncement(body);
      if (!value) return response({ error: "Informe título (até 120 caracteres) e mensagem (até 2.000 caracteres)." }, 400);
      const { data, error } = await admin.from("platform_announcements").insert(value).select().single();
      if (error) throw error;
      return response({ announcement: data });
    }
    if (body.action === "delete") {
      if (typeof body.id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.id)) return response({ error: "Comunicado inválido." }, 400);
      const { error } = await admin.from("platform_announcements").delete().eq("id", body.id);
      if (error) throw error;
      return response({ success: true });
    }
    return response({ error: "Ação inválida." }, 400);
  } catch {
    return response({ error: "Não foi possível concluir a operação." }, 500);
  }
});