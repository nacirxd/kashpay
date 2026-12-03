export interface FeedNotification {
  id: string;
  kind: "sale" | "update";
  title: string;
  message: string;
  createdAt: string;
}

export function buildNotificationFeed(
  announcements: { id: string; title: string; message: string; created_at: string }[],
  sales: { id: string; valor: number; created_at: string; status: string; currency?: string | null }[],
): FeedNotification[] {
  return [
    ...announcements.map((item): FeedNotification => ({ id: `update:${item.id}`, kind: "update", title: item.title, message: item.message, createdAt: item.created_at })),
    ...sales.filter((sale) => sale.status === "approved").map((sale): FeedNotification => ({
      id: `sale:${sale.id}`, kind: "sale", title: "Venda Aprovada",
      message: `Valor ${Number(sale.valor).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${sale.currency === "AOA" ? "Kz" : "MT"}`,
      createdAt: sale.created_at,
    })),
  ].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export function unreadNotifications(items: FeedNotification[], lastReadAt: string) {
  return items.filter((item) => Date.parse(item.createdAt) > Date.parse(lastReadAt)).length;
}