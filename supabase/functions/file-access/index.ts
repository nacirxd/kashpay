// Abre o ficheiro de uma compra: verifica a venda a cada pedido e redireciona
// para um link assinado de curta duração. Vendas estornadas perdem o acesso.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const deny = (msg: string, status = 403) =>
  new Response(msg, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })

Deno.serve(async (req) => {
  if (req.method !== 'GET') return deny('Método não suportado', 405)
  const url = new URL(req.url)
  const s = url.searchParams.get('s') || ''
  const p = url.searchParams.get('p') || ''
  const t = url.searchParams.get('t') || ''
  const uuid = /^[0-9a-f-]{36}$/i
  if (!uuid.test(s) || !uuid.test(p) || t.length < 32) return deny('Link inválido', 400)

  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const { data: sale } = await supabase
    .from('sales').select('id, status, product_id, bumps, bump_product_id, access_token').eq('id', s).maybeSingle()
  if (!sale || !sale.access_token || sale.access_token !== t || sale.status !== 'approved') {
    return deny('Acesso indisponível para esta compra.')
  }
  const allowed = new Set<string>([sale.product_id])
  if (sale.bump_product_id) allowed.add(sale.bump_product_id)
  if (Array.isArray(sale.bumps)) for (const b of sale.bumps) {
    if (b?.id) allowed.add(b.id)
    if (b?.product_id) allowed.add(b.product_id)
  }
  if (!allowed.has(p)) return deny('Acesso indisponível para esta compra.')

  const { data: product } = await supabase
    .from('products').select('delivery_type, file_url').eq('id', p).maybeSingle()
  if (!product || product.delivery_type !== 'file' || !product.file_url) return deny('Ficheiro não encontrado', 404)

  const { data, error } = await supabase.storage.from('product-files').createSignedUrl(product.file_url, 300)
  if (error || !data?.signedUrl) return deny('Não foi possível abrir o ficheiro', 500)
  return new Response(null, { status: 302, headers: { Location: data.signedUrl, 'Cache-Control': 'no-store' } })
})
