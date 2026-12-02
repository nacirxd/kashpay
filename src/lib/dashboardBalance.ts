// Read-only dashboard projection of the existing Finances summary.
export function dashboardBalance(
  sales: { status: string; valor: number | string; created_at: string }[],
  withdrawals: { status: string; valor: number | string }[],
  now = Date.now(),
) {
  const released = sales.filter(s => s.status === "approved" && now - new Date(s.created_at).getTime() >= 7 * 24 * 60 * 60 * 1000)
    .reduce((sum, s) => sum + Number(s.valor), 0);
  const deducted = withdrawals.filter(w => ["aprovado", "pago", "pendente"].includes(w.status))
    .reduce((sum, w) => sum + Number(w.valor), 0);
  return released - deducted;
}