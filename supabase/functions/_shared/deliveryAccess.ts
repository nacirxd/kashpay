// Resolve o link de acesso a enviar nas mensagens de confirmação de compra.
// Para produtos entregues por link, usa o external_url.
// Para ficheiros, devolve um link para a função file-access, que verifica a
// venda a cada abertura (estornos revogam o acesso) e só então gera um link
// assinado de curta duração.

const DIRECT_SIGNED_URL_TTL = 60 * 5 // 5 minutos (uso sem venda associada)

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function saleToken(supabase: any, saleId: string): Promise<string | undefined> {
  const { data } = await supabase.from('sales').select('access_token').eq('id', saleId).maybeSingle()
  if (data?.access_token) return data.access_token
  const bytes = crypto.getRandomValues(new Uint8Array(32))
  const token = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  const { error } = await supabase.from('sales').update({ access_token: token }).eq('id', saleId).is('access_token', null)
  if (error) return undefined
  const { data: again } = await supabase.from('sales').select('access_token').eq('id', saleId).maybeSingle()
  return again?.access_token || undefined
}

export async function resolveAccessUrl(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any, product: any, saleId?: string, productId?: string,
): Promise<string | undefined> {
  try {
    if (!product) return undefined
    const type = product.delivery_type
    if (type === 'link') return product.external_url || undefined
    if (type === 'file' && product.file_url) {
      const pid = productId || product.id
      if (saleId && pid) {
        const token = await saleToken(supabase, saleId)
        if (!token) return undefined
        const base = Deno.env.get('SUPABASE_URL')
        const q = new URLSearchParams({ s: saleId, p: pid, t: token })
        return `${base}/functions/v1/file-access?${q.toString()}`
      }
      const { data, error } = await supabase.storage
        .from('product-files')
        .createSignedUrl(product.file_url, DIRECT_SIGNED_URL_TTL)
      if (error) {
        console.error('[delivery] erro ao gerar link assinado:', error)
        return undefined
      }
      return data?.signedUrl || undefined
    }
    return undefined
  } catch (e) {
    console.error('[delivery] erro ao resolver acesso:', e)
    return undefined
  }
}
