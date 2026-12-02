import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { formatMZN } from "@/lib/currency";
import { motion, MotionConfig } from "framer-motion";
import { DollarSign, TrendingUp, Clock, Wallet, Send, Plus, Save, CreditCard, ArrowUpRight, Receipt, CalendarDays } from "lucide-react";
import { formatDateMZ } from "@/lib/timezone";
import mpesaLogo from "@/assets/mpesa-2.svg";
import emolaLogo from "@/assets/emola-2.svg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { FinancialProgress, FinancialGoals } from "@/components/finance/FinancialProgress";
import { FinanceCharts, FinanceMovements } from "@/components/finance/FinanceActivity";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import "@/components/finance/finances.css";

const WITHDRAW_FEE_RATE = 0.15;

const Finances = () => {
  const { user } = useAuth();
  const [sales, setSales] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"resumo" | "saque">("resumo");
  const [showWithdrawForm, setShowWithdrawForm] = useState(false);
  const [period, setPeriod] = useState("all");
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [holderName, setHolderName] = useState("KashPay");

  // Withdraw form
  const [valor, setValor] = useState("");
  const [metodo, setMetodo] = useState("mpesa");
  const [conta, setConta] = useState("");
  const [nomeConta, setNomeConta] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [savingPayment, setSavingPayment] = useState(false);

  // Saved payment info from profile
  const [paymentInfo, setPaymentInfo] = useState<Record<string, string>>({});
  // Editable payment info fields
  const [editPayment, setEditPayment] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!user) return;
    Promise.all([
      supabase.from("sales").select("*, products!sales_product_id_fkey(nome)").eq("user_id", user.id).order("created_at", { ascending: false }),
      supabase.from("withdrawals").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
      supabase.from("profiles").select("nome, mpesa_nome, mpesa_telefone, emola_nome, emola_telefone, banco_nome, banco_conta").eq("user_id", user.id).single(),
    ]).then(([salesRes, withdrawRes, profileRes]) => {
      setSales(salesRes.data || []);
      setWithdrawals(withdrawRes.data || []);
      if (profileRes.data) {
        const p = profileRes.data as any;
        if (typeof p.nome === "string" && p.nome.trim()) setHolderName(p.nome.trim());
        const info = {
          mpesa_nome: p.mpesa_nome || "",
          mpesa_telefone: p.mpesa_telefone || "",
          emola_nome: p.emola_nome || "",
          emola_telefone: p.emola_telefone || "",
          banco_nome: p.banco_nome || "",
          banco_conta: p.banco_conta || "",
        };
        setPaymentInfo(info);
        setEditPayment(info);
      }
      setLoading(false);
      setUpdatedAt(new Date());
    });
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const refresh = async () => {
      if (document.hidden) return;
      const [salesRes, withdrawRes] = await Promise.all([
        supabase.from("sales").select("*, products!sales_product_id_fkey(nome)").eq("user_id", user.id).order("created_at", { ascending: false }),
        supabase.from("withdrawals").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
      ]);
      if (salesRes.error || withdrawRes.error) return;
      setSales(salesRes.data || []);
      setWithdrawals(withdrawRes.data || []);
      setUpdatedAt(new Date());
    };
    const interval = window.setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => { window.clearInterval(interval); document.removeEventListener("visibilitychange", refresh); };
  }, [user]);

  // Pre-fill form when method changes or payment info loads
  useEffect(() => {
    if (metodo === "mpesa") {
      setNomeConta(paymentInfo.mpesa_nome || "");
      setConta(paymentInfo.mpesa_telefone || "");
    } else if (metodo === "emola") {
      setNomeConta(paymentInfo.emola_nome || "");
      setConta(paymentInfo.emola_telefone || "");
    } else {
      setNomeConta(paymentInfo.banco_nome || "");
      setConta(paymentInfo.banco_conta || "");
    }
  }, [metodo, paymentInfo]);

  const summary = useMemo(() => {
    const now = Date.now();
    const RELEASE_MS = 7 * 24 * 60 * 60 * 1000;
    const approved = sales.filter((s) => s.status === "approved");
    const pending = sales.filter((s) => s.status === "pending");
    const refunded = sales.filter((s) => s.status === "refunded" || s.status === "chargeback");

    // Vendas aprovadas só ficam liberadas 7 dias depois da compra
    const availableApproved = approved.filter((s) => now - new Date(s.created_at).getTime() >= RELEASE_MS);
    const heldApproved = approved.filter((s) => now - new Date(s.created_at).getTime() < RELEASE_MS);


    const totalAvailable = availableApproved.reduce((a, s) => a + Number(s.valor), 0);
    const totalHeld = heldApproved.reduce((a, s) => a + Number(s.valor), 0);
    const totalWithdrawn = withdrawals
      .filter((w) => w.status === "aprovado" || w.status === "pago")
      .reduce((a, w) => a + Number(w.valor), 0);
    const pendingWithdraw = withdrawals
      .filter((w) => w.status === "pendente")
      .reduce((a, w) => a + Number(w.valor), 0);
    return {
      saldo: totalAvailable - totalWithdrawn - pendingWithdraw,
      pendente: pending.reduce((a, s) => a + Number(s.valor), 0) + totalHeld,
      reembolsado: refunded.reduce((a, s) => a + Number(s.valor), 0),
      total: sales.length,
      pendingWithdraw,
      aLiberar: totalHeld,

    };
  }, [sales, withdrawals]);

  const withdrawStatusLabels: Record<string, string> = {
    pendente: "Pendente",
    aprovado: "Aprovado",
    pago: "Pago",
    rejeitado: "Rejeitado",
  };

  const withdrawStatusColors: Record<string, string> = {
    pendente: "text-warning",
    aprovado: "text-chart-2",
    pago: "text-primary",
    rejeitado: "text-destructive",
  };

  const cumulativeRevenue = useMemo(() => sales.filter(s => s.status === "approved").reduce((total, s) => total + Number(s.valor), 0), [sales]);
  const periodData = useMemo(() => {
    const cutoff = period === "all" ? 0 : Date.now() - Number(period) * 24 * 60 * 60 * 1000;
    const selectedSales = sales.filter(s => new Date(s.created_at).getTime() >= cutoff);
    const selectedWithdrawals = withdrawals.filter(w => new Date(w.created_at).getTime() >= cutoff);
    const approved = selectedSales.filter(s => s.status === "approved");
    const revenue = approved.reduce((total, s) => total + Number(s.valor), 0);
    return { sales: selectedSales, withdrawals: selectedWithdrawals, revenue, ticket: approved.length ? revenue / approved.length : 0 };
  }, [sales, withdrawals, period]);
  const summaryCards = [
    { label: "Faturamento total", value: formatMZN(periodData.revenue), icon: DollarSign, color: "text-primary", note: "Aprovado no período" },
    { label: "Saldo disponível", value: formatMZN(summary.saldo), icon: Wallet, color: "text-primary", note: "Posição atual · para saque" },
    { label: "Pendente / a liberar", value: formatMZN(summary.pendente), icon: Clock, color: "text-warning", note: "Posição atual" },
    { label: "Total de transações", value: periodData.sales.length.toLocaleString("pt-BR"), icon: Receipt, color: "text-chart-2", note: "Vendas no período" },
    { label: "Ticket médio", value: formatMZN(periodData.ticket), icon: TrendingUp, color: "text-chart-2", note: "Vendas aprovadas" },
  ];

  const handleWithdraw = async (e: React.FormEvent): Promise<boolean> => {
    e.preventDefault();
    if (!user) return false;

    const amount = parseFloat(valor);
    if (isNaN(amount) || amount <= 0) {
      toast.error("Informe um valor válido.");
      return false;
    }
    if (amount > summary.saldo) {
      toast.error("Saldo insuficiente.");
      return false;
    }
    if (!conta.trim()) {
      toast.error("Informe o número da conta.");
      return false;
    }
    if (!nomeConta.trim()) {
      toast.error("Informe o nome do titular.");
      return false;
    }

    setSubmitting(true);

    // Save payment info to profile
    let profileUpdate: { mpesa_nome?: string; mpesa_telefone?: string; emola_nome?: string; emola_telefone?: string; banco_nome?: string; banco_conta?: string } = {};
    if (metodo === "mpesa") {
      profileUpdate = { mpesa_nome: nomeConta.trim(), mpesa_telefone: conta.trim() };
    } else if (metodo === "emola") {
      profileUpdate = { emola_nome: nomeConta.trim(), emola_telefone: conta.trim() };
    } else {
      profileUpdate = { banco_nome: nomeConta.trim(), banco_conta: conta.trim() };
    }
    await supabase.from("profiles").update(profileUpdate).eq("user_id", user.id);
    setPaymentInfo((prev) => ({ ...prev, ...profileUpdate as Record<string, string> }));

    const { error, data } = await supabase.from("withdrawals").insert({
      user_id: user.id,
      valor: amount,
      metodo,
      conta: conta.trim(),
    }).select().single();
    setSubmitting(false);

    if (error) {
      toast.error("Erro ao solicitar saque.");
      return false;
    } else {
      toast.success("Pedido de saque enviado!");
      setWithdrawals((prev) => [data, ...prev]);
      setValor("");
      setShowWithdrawForm(false);
      return true;
    }
  };

  const handleSavePaymentMethods = async () => {
    if (!user) return;
    setSavingPayment(true);
    const update = {
      mpesa_nome: editPayment.mpesa_nome?.trim() || "",
      mpesa_telefone: editPayment.mpesa_telefone?.trim() || "",
      emola_nome: editPayment.emola_nome?.trim() || "",
      emola_telefone: editPayment.emola_telefone?.trim() || "",
      banco_nome: editPayment.banco_nome?.trim() || "",
      banco_conta: editPayment.banco_conta?.trim() || "",
    };
    const { error } = await supabase.from("profiles").update(update).eq("user_id", user.id);
    setSavingPayment(false);
    if (error) {
      toast.error("Erro ao guardar dados de pagamento.");
    } else {
      toast.success("Dados de pagamento guardados!");
      setPaymentInfo(update);
    }
  };

  return (
    <DashboardLayout>
      <MotionConfig reducedMotion="user"><div className="kp-finances">
      <header className="kf-header">
        <div><p className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase text-primary"><Wallet size={13} />Sua central financeira</p><h1>Finanças</h1><p className="mt-2 text-sm text-muted-foreground">Seu faturamento, suas conquistas, seu próximo nível.</p></div>
        <div className="flex flex-wrap items-center gap-4">
          <span className="kf-updated" role="status">{loading ? "Atualizando dados" : updatedAt ? `Atualizado às ${updatedAt.toLocaleTimeString("pt-BR", { timeZone: "Africa/Maputo", hour: "2-digit", minute: "2-digit" })}` : "Dados financeiros"}</span>
          <Select value={period} onValueChange={setPeriod}><SelectTrigger className="w-48" aria-label="Período financeiro"><CalendarDays className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" /><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Todo o período</SelectItem><SelectItem value="7">Últimos 7 dias</SelectItem><SelectItem value="30">Últimos 30 dias</SelectItem><SelectItem value="90">Últimos 90 dias</SelectItem></SelectContent></Select>
        </div>
      </header>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : (
        <div className="space-y-6">
          <FinancialProgress revenue={cumulativeRevenue} holder={holderName} />
          <div className="kf-metrics">
            {summaryCards.map((card, i) => (
              <motion.div key={card.label} className="kf-metric" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs text-muted-foreground">{card.label}</span>
                  <card.icon className={`h-4 w-4 shrink-0 ${card.color}`} />
                </div>
                <div className="kf-metric-value">{card.value}</div>
                <p className="mt-2 text-[10px] text-muted-foreground">{card.note}</p>
              </motion.div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div className="flex gap-1 rounded-lg bg-muted p-1 w-fit" role="tablist" aria-label="Visão financeira">
            <Button variant="ghost" role="tab" aria-selected={activeTab === "resumo"}
              onClick={() => setActiveTab("resumo")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === "resumo" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <TrendingUp className="inline-block h-4 w-4 mr-1.5 -mt-0.5" />
              Resumo
            </Button>
            <Button variant="ghost" role="tab" aria-selected={activeTab === "saque"}
              onClick={() => setActiveTab("saque")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === "saque" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Wallet className="inline-block h-4 w-4 mr-1.5 -mt-0.5" />
              Saque
            </Button>
            </div>
            {activeTab === "resumo" && <Button variant="outline" size="sm" onClick={() => setActiveTab("saque")}>Gerir saques<ArrowUpRight className="ml-2 h-4 w-4" /></Button>}
          </div>

          {activeTab === "resumo" && (
            <div>
              <FinanceCharts sales={periodData.sales} available={summary.saldo} held={summary.pendente} refunded={summary.reembolsado} />
              <FinancialGoals revenue={cumulativeRevenue} />
              <FinanceMovements sales={periodData.sales} withdrawals={periodData.withdrawals} />
            </div>
          )}

          {activeTab === "saque" && (
            <div className="space-y-6">
              {/* Métodos de pagamento guardados */}
              <motion.div className="kf-methods" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-primary" />
                    Métodos de pagamento
                  </h2>
                  <Button size="sm" variant="outline" onClick={handleSavePaymentMethods} disabled={savingPayment}>
                    {savingPayment ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" /> : <><Save className="mr-2 h-4 w-4" /> Guardar</>}
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* M-Pesa */}
                  <div className="space-y-3 kf-payment-method">
                    <h3 className="text-sm font-medium flex items-center gap-2">
                      <img src={mpesaLogo} alt="M-Pesa" className="h-6 w-6 rounded" />
                      M-Pesa
                    </h3>
                    <div className="space-y-2">
                      <Label htmlFor="mpesa_telefone" className="text-xs">Número de telefone</Label>
                      <Input id="mpesa_telefone" placeholder="Ex: 84 123 4567" value={editPayment.mpesa_telefone || ""} onChange={(e) => setEditPayment((p) => ({ ...p, mpesa_telefone: e.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="mpesa_nome" className="text-xs">Nome</Label>
                      <Input id="mpesa_nome" placeholder="Ex: João Silva" value={editPayment.mpesa_nome || ""} onChange={(e) => setEditPayment((p) => ({ ...p, mpesa_nome: e.target.value }))} />
                    </div>
                  </div>
                  {/* e-Mola */}
                  <div className="space-y-3 kf-payment-method">
                    <h3 className="text-sm font-medium flex items-center gap-2">
                      <img src={emolaLogo} alt="e-Mola" className="h-6 w-6 rounded" />
                      e-Mola
                    </h3>
                    <div className="space-y-2">
                      <Label htmlFor="emola_telefone" className="text-xs">Número de telefone</Label>
                      <Input id="emola_telefone" placeholder="Ex: 86 123 4567" value={editPayment.emola_telefone || ""} onChange={(e) => setEditPayment((p) => ({ ...p, emola_telefone: e.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="emola_nome" className="text-xs">Nome</Label>
                      <Input id="emola_nome" placeholder="Ex: João Silva" value={editPayment.emola_nome || ""} onChange={(e) => setEditPayment((p) => ({ ...p, emola_nome: e.target.value }))} />
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Solicitar saque + histórico */}
              <div className="flex justify-end">
                <Dialog open={showWithdrawForm} onOpenChange={setShowWithdrawForm}>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <Plus className="mr-2 h-4 w-4" />
                      Solicitar saque
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2">
                        <Send className="h-4 w-4 text-primary" />
                        Solicitar saque
                      </DialogTitle>
                    </DialogHeader>
                    <p className="text-sm text-muted-foreground">
                      Saldo disponível: <span className="font-semibold text-foreground">{formatMZN(summary.saldo)}</span>
                      {summary.aLiberar > 0 && (
                        <span className="mt-1 block text-xs">
                          A liberar em até 7 dias: {formatMZN(summary.aLiberar)}
                        </span>
                      )}
                    </p>

                    <form onSubmit={handleWithdraw} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="valor">Valor (MT)</Label>
                        <Input id="valor" type="number" min="1" step="0.01" placeholder="Ex: 5000" value={valor} onChange={(e) => setValor(e.target.value)} required />
                        {(() => {
                          const gross = parseFloat(valor);
                          if (isNaN(gross) || gross <= 0) return null;
                          const fee = gross * WITHDRAW_FEE_RATE;
                          const net = gross - fee;
                          return (
                            <div className="rounded-lg border border-border/50 bg-muted/30 p-3 text-xs space-y-1">
                              <div className="flex justify-between text-muted-foreground">
                                <span>Taxa de saque (15%)</span>
                                <span>-{formatMZN(fee)}</span>
                              </div>
                              <div className="flex justify-between font-semibold text-foreground">
                                <span>Você recebe</span>
                                <span>{formatMZN(net)}</span>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="metodo">Método</Label>
                        <select id="metodo" value={metodo} onChange={(e) => setMetodo(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                          <option value="mpesa">M-Pesa</option>
                          <option value="emola">e-Mola</option>
                          <option value="banco">Conta Bancária</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="nomeConta">Nome do titular</Label>
                        <Input id="nomeConta" placeholder="Ex: João Silva" value={nomeConta} onChange={(e) => setNomeConta(e.target.value)} required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="conta">{metodo === "banco" ? "Número da conta (IBAN)" : "Número de telefone"}</Label>
                        <Input id="conta" placeholder={metodo === "banco" ? "Ex: 00001234567890" : "Ex: 84 123 4567"} value={conta} onChange={(e) => setConta(e.target.value)} required />
                      </div>
                      <Button type="submit" className="w-full" disabled={submitting || summary.saldo <= 0}>
                        {submitting ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" /> : <><Wallet className="mr-2 h-4 w-4" /> Solicitar saque</>}
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              <motion.div className="kf-section border-t border-border" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <h2 className="mb-4">Histórico de saques</h2>
                <div className="overflow-x-auto">
                  <table className="kf-table">
                    <thead>
                      <tr className="border-b border-border/50">
                        <th className="px-6 py-3 text-left font-medium text-muted-foreground">Valor</th>
                        <th className="px-6 py-3 text-left font-medium text-muted-foreground">Método</th>
                        <th className="px-6 py-3 text-left font-medium text-muted-foreground">Conta</th>
                        <th className="px-6 py-3 text-left font-medium text-muted-foreground">Status</th>
                        <th className="px-6 py-3 text-left font-medium text-muted-foreground">Data</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                      {withdrawals.length === 0 ? (
                        <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">Nenhum saque solicitado.</td></tr>
                      ) : withdrawals.map((w) => (
                        <tr key={w.id} className="hover:bg-muted/30 transition-colors">
                          <td className="px-6 py-3 font-medium">
                            {formatMZN(Number(w.valor))}
                            <div className="text-[11px] font-normal text-muted-foreground">Recebe: {formatMZN(Number(w.valor) * (1 - WITHDRAW_FEE_RATE))}</div>
                          </td>
                          <td className="px-6 py-3 capitalize">{w.metodo === "mpesa" ? "M-Pesa" : w.metodo === "emola" ? "e-Mola" : "Banco"}</td>
                          <td className="px-6 py-3 text-muted-foreground">{w.conta}</td>
                          <td className={`px-6 py-3 font-medium ${withdrawStatusColors[w.status] || ""}`}>{withdrawStatusLabels[w.status] || w.status}</td>
                          <td className="px-6 py-3 text-muted-foreground">{formatDateMZ(w.created_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            </div>
          )}
        </div>
      )}
      </div></MotionConfig>
    </DashboardLayout>
  );
};

export default Finances;
