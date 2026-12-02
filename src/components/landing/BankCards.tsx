import { useEffect, useRef, type PointerEvent } from "react";
import "./bank-cards.css";

function CardMark() {
  return <span className="kp-card-mark" aria-hidden="true"><i /><i /><i /></span>;
}

function EMVChip() {
  return <span className="kp-emv" aria-hidden="true"><span className="kp-emv-core" />{Array.from({ length: 6 }, (_, i) => <span className={`kp-emv-pad kp-emv-pad-${i + 1}`} key={i} />)}</span>;
}

function CardFace({ edition, variant, name, lastDigits = "3749" }: { edition: string; variant: string; name: string; lastDigits?: string }) {
  return (
    <div className={`kp-bank-card kp-bank-card--${variant}`} role="img" aria-label={`Cartão virtual KashPay ${edition} de ${name}, acabamento metálico e chip EMV`}>
      <div className="kp-card-grain" aria-hidden="true" />
      <div className="kp-card-brand"><span>KashPay</span><CardMark /></div>
      <div className="kp-card-chip-row"><EMVChip /><span className="kp-contactless" aria-hidden="true"><i /><i /><i /></span></div>
      <div className="kp-card-bottom">
        <span className="kp-card-edition">{name}</span>
        <span className="kp-card-number" aria-hidden="true"><span>4430</span><span className="kp-card-number-mask">••••</span><span className="kp-card-number-mask">••••</span><span>{lastDigits}</span></span>
        <span className="kp-card-detail">{edition}</span>
      </div>
      <span className="kp-card-edge" aria-hidden="true" />
    </div>
  );
}

export function EmeraldCard({ name = "Kollan" }: { name?: string } = {}) { return <CardFace edition="Emerald" variant="emerald" name={name} />; }
export function MidnightCard({ name = "Norberto" }: { name?: string } = {}) { return <CardFace edition="Midnight" variant="midnight" name={name} />; }
export function PlatinumCard({ name = "Agostinho" }: { name?: string } = {}) { return <CardFace edition="Platinum" variant="platinum" name={name} lastDigits="7394" />; }

export default function BankCards() {
  const scene = useRef<HTMLDivElement>(null);
  const frame = useRef<number | null>(null);
  useEffect(() => () => { if (frame.current !== null) cancelAnimationFrame(frame.current); }, []);

  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const element = scene.current;
      if (!element) return;
      element.style.setProperty("--kp-tilt-x", `${(y - .5) * -5}deg`);
      element.style.setProperty("--kp-tilt-y", `${(x - .5) * 6}deg`);
      element.style.setProperty("--kp-light-x", `${30 + x * 40}%`);
      element.style.setProperty("--kp-light-y", `${20 + y * 45}%`);
      frame.current = null;
    });
  };

  const reset = () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    const element = scene.current;
    if (!element) return;
    element.style.removeProperty("--kp-tilt-x");
    element.style.removeProperty("--kp-tilt-y");
    element.style.removeProperty("--kp-light-x");
    element.style.removeProperty("--kp-light-y");
  };

  return (
    <div className="kp-card-stage" onPointerMove={move} onPointerLeave={reset}>
      <div className="kp-card-scene" ref={scene} aria-label="Composição de três cartões virtuais KashPay">
        <div className="kp-card-position kp-card-position--midnight"><div className="kp-card-float"><MidnightCard /></div></div>
        <div className="kp-card-position kp-card-position--platinum"><div className="kp-card-float"><PlatinumCard /></div></div>
        <div className="kp-card-position kp-card-position--emerald"><div className="kp-card-float"><EmeraldCard /></div></div>
      </div>
      <div className="kp-card-stage-caption" aria-hidden="true"><span /> KASHPAY / EMERALD · MIDNIGHT · PLATINUM</div>
    </div>
  );
}
