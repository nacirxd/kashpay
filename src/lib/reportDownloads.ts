import { reportMoney, reportStats, paymentName, saleCurrency, STATUS_NAMES, type ReportSale } from "@/lib/reportAnalytics";
import { formatDateTimeMZ } from "@/lib/timezone";

export function reportCsvCell(value: unknown) {
  let text = String(value ?? "");
  if (/^[\s]*[=+\-@\t\r\n]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}
export function buildReportCSV(sales: ReportSale[], period: string, currency: string) {
  const stats = reportStats(sales);
  const rows: unknown[][] = [
    ["KashPay", "Relatório financeiro"], ["Período", period], ["Moeda", currency],
    ["Receita aprovada", stats.revenue.toFixed(2)], ["Receita líquida", "Não definida"],
    ["Volume de transações", stats.volume.toFixed(2)], ["Transações", stats.transactions],
    ["Aprovados", stats.approved], ["Pendentes", stats.pending], ["Falhados", stats.failed],
    ["Ticket médio", stats.ticket.toFixed(2)], ["Taxa de aprovação (%)", stats.approvalRate.toFixed(2)], [],
    ["ID", "Data", "Produto", "Comprador", "Email", "Valor", "Moeda", "Estado", "Método", "Origem", "Campanha"],
    ...sales.map(s => [s.id, formatDateTimeMZ(s.created_at), s.products?.nome || "Produto", s.buyer_name || "—", s.buyer_email || "—", Number(s.valor).toFixed(2), saleCurrency(s), STATUS_NAMES[s.status] || s.status, paymentName(s), s.utm_source || "Direto", s.utm_campaign || "—"]),
  ];
  return "\uFEFF" + rows.map(row => row.map(reportCsvCell).join(",")).join("\r\n");
}
export function downloadReportBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url; link.download = filename;
  document.body.appendChild(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
export async function deliverReport(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: blob.type });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: filename }); return; }
    catch (error) { if ((error as DOMException).name === "AbortError") return; }
  }
  downloadReportBlob(blob, filename);
}
const pdfText = (value: unknown) => String(value ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/[—–]/g, "-").replace(/•/g, " ");

export async function buildReportPDF(sales: ReportSale[], period: string, currency: string): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  const stats = reportStats(sales);
  const root = document.querySelector(".kp-reports");
  const computed = root ? getComputedStyle(root) : null;
  const canvas = document.createElement("canvas").getContext("2d");
  const tokenColor = (token: string, fallback: string) => {
    if (!canvas || !computed) return fallback;
    canvas.fillStyle = `hsl(${computed.getPropertyValue(token).trim()})`;
    return canvas.fillStyle;
  };
  const ink = tokenColor("--foreground", "#10192b");
  const muted = tokenColor("--muted-foreground", "#667085");
  const primary = tokenColor("--primary", "#00b887");
  const border = tokenColor("--border", "#e4e7ec");
  // Printed reports always use a white paper surface, independent of app dark mode.
  const foreground = document.documentElement.classList.contains("dark") ? "#10192b" : ink;
  doc.setProperties({ title: "KashPay - Relatório financeiro", subject: period, author: "KashPay" });
  let y = 18;
  const header = () => {
    doc.setFillColor(primary); doc.rect(14, 15, 3, 9, "F");
    doc.setTextColor(foreground); doc.setFont("helvetica", "bold"); doc.setFontSize(20); doc.text("KashPay", 21, 22);
    doc.setFontSize(9); doc.setFont("helvetica", "normal"); doc.setTextColor(muted);
    doc.text("RELATÓRIO FINANCEIRO", 14, 34);
    doc.text(pdfText(`${period} | ${currency}`), 14, 40);
    doc.setDrawColor(border); doc.line(14, 45, 196, 45);
    y = 54;
  };
  header();
  const metrics = [
    ["Receita aprovada", reportMoney(stats.revenue, currency)], ["Receita líquida", "Não definida"],
    ["Volume de transações", reportMoney(stats.volume, currency)], ["Transações", String(stats.transactions)],
    ["Aprovados", String(stats.approved)], ["Pendentes", String(stats.pending)],
    ["Falhados", String(stats.failed)], ["Ticket médio", reportMoney(stats.ticket, currency)],
    ["Taxa de aprovação", `${stats.approvalRate.toFixed(1)}%`], ["Reembolsos / chargebacks", reportMoney(stats.refundedAmount, currency)],
  ];
  metrics.forEach(([label, value], i) => {
    const x = 14 + (i % 2) * 94;
    const rowY = y + Math.floor(i / 2) * 18;
    doc.setFontSize(8); doc.setTextColor(muted); doc.text(pdfText(label), x, rowY);
    doc.setFontSize(12); doc.setTextColor(foreground); doc.setFont("helvetica", "bold"); doc.text(pdfText(value), x, rowY + 7); doc.setFont("helvetica", "normal");
  });
  y += 100;
  const tableHeader = () => {
    doc.setDrawColor(border); doc.line(14, y, 196, y);
    doc.setFontSize(8); doc.setTextColor(muted);
    doc.text("Data", 14, y + 6); doc.text("Produto / comprador", 48, y + 6); doc.text("Estado / método", 111, y + 6); doc.text(`Valor (${currency})`, 196, y + 6, { align: "right" });
    y += 11;
  };
  tableHeader();
  sales.forEach(sale => {
    if (y > 262) { doc.addPage(); header(); tableHeader(); }
    const product = doc.splitTextToSize(pdfText(sale.products?.nome || "Produto"), 58).slice(0, 2);
    const buyer = doc.splitTextToSize(pdfText(sale.buyer_name || "—"), 58).slice(0, 1);
    const method = doc.splitTextToSize(pdfText(paymentName(sale)), 38).slice(0, 1);
    doc.setFontSize(8); doc.setTextColor(foreground);
    doc.text(pdfText(formatDateTimeMZ(sale.created_at)), 14, y + 4, { maxWidth: 32 });
    doc.text(product, 48, y + 4); doc.text(pdfText(STATUS_NAMES[sale.status] || sale.status), 111, y + 4);
    doc.text(pdfText(Number(sale.valor).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })), 196, y + 4, { align: "right" });
    doc.setFontSize(7); doc.setTextColor(muted); doc.text(buyer, 48, y + 12); doc.text(method, 111, y + 12);
    y += 20; doc.setDrawColor(border); doc.line(14, y - 2, 196, y - 2);
  });
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i); doc.setFontSize(7); doc.setTextColor(muted);
    doc.text(pdfText(`KashPay | ${formatDateTimeMZ(new Date().toISOString())}`), 14, 287);
    doc.text(`${i} / ${pages}`, 196, 287, { align: "right" });
  }
  return doc.output("blob");
}