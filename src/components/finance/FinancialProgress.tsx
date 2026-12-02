import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check, LockKeyhole, Sparkles } from "lucide-react";
import { EmeraldCard, PlatinumCard, MidnightCard } from "@/components/landing/BankCards";
import { FINANCE_LEVELS, financeProgress } from "@/lib/financeProgress";
import { formatMZN } from "@/lib/currency";

const cards = [EmeraldCard, PlatinumCard, MidnightCard];

export function FinancialProgress({ revenue, holder }: { revenue: number; holder: string }) {
  const progress = financeProgress(revenue);
  const Card = cards[progress.index];
  const reducedMotion = useReducedMotion();
  const previous = useRef(progress.index);
  const [achievement, setAchievement] = useState(false);
  useEffect(() => {
    if (progress.index > previous.current) setAchievement(true);
    previous.current = progress.index;
  }, [progress.index]);

  return <>
    <section className="kf-progression" aria-label="Nível financeiro atual">
      <div>
        <span className="kf-level-label"><Sparkles size={13} />KashPay {progress.edition} · {progress.name}</span>
        <p className="mt-6 text-xs text-muted-foreground">Faturamento acumulado · vendas aprovadas</p>
        <p className="kf-revenue mt-2">{formatMZN(revenue)}</p>
        <div className="kf-progress-heading"><span>{progress.complete ? "Meta máxima alcançada" : progress.next ? `Rumo ao KashPay ${progress.next}` : "Rumo à meta de 1 milhão"}</span><strong className="text-primary">{progress.percentage.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%</strong></div>
        <div className="kf-progress-track" role="progressbar" aria-label="Progresso de faturamento" aria-valuenow={progress.percentage} aria-valuemin={0} aria-valuemax={100}>
          <motion.span initial={false} animate={{ width: `${progress.percentage}%` }} transition={{ duration: reducedMotion ? 0 : .8 }} />
        </div>
        <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground"><span>Meta do nível: {formatMZN(progress.goal)}</span><span className="flex items-center gap-1"><ArrowUpRight size={12} />Faltam {formatMZN(progress.remaining)}</span></div>
        {achievement && <p className="kf-achievement" role="status"><Sparkles size={14} />Novo nível desbloqueado: KashPay {progress.edition}.</p>}
      </div>
      <div>
        <div className="kf-card-showcase"><motion.div key={progress.edition} initial={reducedMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5 }}><Card name={holder} /></motion.div></div>
        <p className="kf-card-caption">KASHPAY {progress.edition.toUpperCase()} / {progress.name.toUpperCase()}</p>
      </div>
    </section>
  </>;
}

export function FinancialGoals({ revenue }: { revenue: number }) {
  return <section className="kf-section" aria-label="Metas financeiras">
    <div className="flex flex-wrap items-end justify-between gap-2"><div><h2>Seu próximo capítulo</h2><p className="mt-1 text-xs text-muted-foreground">Conquistas que acompanham o crescimento do seu negócio.</p></div><span className="text-xs text-muted-foreground">Meta máxima · {formatMZN(1_000_000)}</span></div>
    <div className="kf-goals">{FINANCE_LEVELS.map((level, i) => {
      const Card = cards[i];
      const unlocked = revenue >= (level.minimum || 1);
      const percentage = Math.min(100, Math.max(0, revenue) / level.goal * 100);
      return <div className="kf-goal" key={level.edition} data-unlocked={unlocked}>
        <div className="kf-goal-card" data-locked={!unlocked}><Card name={level.name} /></div>
        <div><div className="flex items-center justify-between gap-2"><h3 className="text-sm font-semibold">{level.edition}</h3>{unlocked ? <Check size={14} className="text-primary" /> : <LockKeyhole size={13} className="text-muted-foreground" />}</div><p className="mt-1 text-xs text-muted-foreground">{level.name} · {unlocked ? "Desbloqueado" : "A conquistar"}</p>
        <div className="kf-progress-track mt-4" role="progressbar" aria-label={`Meta ${level.edition}`} aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100}><motion.span initial={false} animate={{ width: `${percentage}%` }} /></div><div className="mt-2 flex flex-wrap justify-between gap-1 text-[10px] text-muted-foreground"><span>{formatMZN(level.goal)}</span><span>{percentage.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%</span></div></div>
      </div>;
    })}</div>
  </section>;
}