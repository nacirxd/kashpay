const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Integração antiga retirada: o checkout atual usa zenofy-create-payment.
// Esta rota permanece apenas para informar clientes antigos, sem ler dados,
// criar vendas, obter credenciais ou contactar qualquer fornecedor externo.
Deno.serve((req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  return new Response(JSON.stringify({
    error: 'Este método de pagamento foi desativado. Atualize a página e use o checkout atual.',
  }), {
    status: 410,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
