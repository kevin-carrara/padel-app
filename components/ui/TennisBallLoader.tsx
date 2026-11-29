import { useId } from 'react'

const css = `
  .tbl-page { min-height: 60vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1.5rem; }
  .tbl-stage { width: 100%; height: 160px; position: relative; }
  .tbl-ground {
    position: absolute; bottom: 14px; left: 50%; transform: translateX(-50%);
    width: 64px; height: 9px; border-radius: 50%;
    background: radial-gradient(ellipse at center, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 72%);
    animation: lv-ball-shadow 1.1s cubic-bezier(.45,0,.55,1) infinite;
  }
  /* Static centering slot — the bounce animation's transform lives one level deeper,
     so it never fights with the translateX(-50%) that keeps the ball centered. */
  .tbl-ball-slot { position: absolute; bottom: 14px; left: 50%; transform: translateX(-50%); }
  .tbl-ball-wrap {
    animation: lv-ball-bounce 1.1s cubic-bezier(.45,0,.55,1) infinite;
    display: flex;
  }
  .tbl-ball {
    display: block;
    filter: drop-shadow(0 0 10px rgba(199,233,78,0.40));
    animation: lv-ball-spin 1.1s linear infinite;
  }
  .tbl-label {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .8125rem; font-weight: 600; letter-spacing: .02em;
    color: rgba(195,197,217,0.55); margin: 0;
  }

  .tbl-inline { display: inline-flex; align-items: center; gap: .5rem; }
  .tbl-inline-ball { display: flex; animation: lv-ball-bounce-sm 0.6s ease-in-out infinite; }

  /* El movimiento ES el mensaje de este componente (loading indicator), así que bajo
     prefers-reduced-motion lo cambiamos por un pulso de opacidad en vez de apagarlo del todo. */
  @media (prefers-reduced-motion: reduce) {
    .tbl-ball-wrap, .tbl-ball, .tbl-inline-ball { animation: lv-pulse 1.8s ease-in-out infinite; }
    .tbl-ground { animation: none; }
  }
`

/** Variante 3 aprobada: costuras anchas tipo emoji, curvas abiertas (sin efecto rombo) */
function BallSvg({ size, className }: { size: number; className?: string }) {
  // Stable, hydration-safe ids so several loaders on one page don't collide
  const id = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`tbl-g${id}`} cx="34%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#eefbb0" />
          <stop offset="45%" stopColor="#cbe84e" />
          <stop offset="100%" stopColor="#8fae1f" />
        </radialGradient>
        <clipPath id={`tbl-c${id}`}><circle cx="32" cy="32" r="30" /></clipPath>
      </defs>
      <circle cx="32" cy="32" r="30" fill={`url(#tbl-g${id})`} />
      <g clipPath={`url(#tbl-c${id})`}>
        <path d="M6,2 C22,14 22,50 6,62" fill="none" stroke="#fbfff0" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M58,2 C42,14 42,50 58,62" fill="none" stroke="#fbfff0" strokeWidth="5.5" strokeLinecap="round" />
      </g>
      <circle cx="32" cy="32" r="30" fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth="1.5" />
    </svg>
  )
}

type Props = {
  variant?: 'page' | 'inline'
  label?: string
}

/** Pelota de pádel rebotando — loader compartido de Luminous Velocity */
export function TennisBallLoader({ variant = 'page', label }: Props) {
  if (variant === 'inline') {
    return (
      <span className="tbl-inline" role="status" aria-live="polite">
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <span className="tbl-inline-ball" aria-hidden="true">
          <BallSvg size={14} />
        </span>
        {label && <span>{label}</span>}
        {!label && <span className="sr-only">Cargando…</span>}
      </span>
    )
  }

  return (
    <div className="tbl-page" role="status" aria-live="polite">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="tbl-stage">
        <div className="tbl-ground" aria-hidden="true" />
        <div className="tbl-ball-slot" aria-hidden="true">
          <div className="tbl-ball-wrap">
            <BallSvg size={36} className="tbl-ball" />
          </div>
        </div>
      </div>
      <p className="tbl-label">{label ?? 'Cargando…'}</p>
    </div>
  )
}
