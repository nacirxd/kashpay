// Desativada: o cadastro já não usa código por WhatsApp (conta criada direto e
// aprovada manualmente). Mantida só para responder a clientes antigos.
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
Deno.serve((req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  return new Response(JSON.stringify({ error: 'Verificação por WhatsApp desativada' }), {
    status: 410, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
