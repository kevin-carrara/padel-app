'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { TennisBallLoader } from '@/components/ui/TennisBallLoader'

// ── Types ─────────────────────────────────────────────────────────────────────
type Position = 'drive' | 'reves' | 'ambas'
type Level = 'avanzado' | 'cuarta' | 'quinta' | 'sexta_mas' | 'sexta' | 'septima_mas' | 'septima' | 'octava'

// ── Court SVG (Luminous Velocity palette) ─────────────────────────────────────
function CourtView({ side, active }: { side: 'right' | 'left' | 'both'; active: boolean }) {
  const courtFill   = active ? 'rgba(0,82,255,0.12)'  : 'rgba(183,196,255,0.04)'
  const lineColor   = active ? 'rgba(0,219,233,0.40)' : 'rgba(183,196,255,0.15)'
  const netColor    = active ? 'rgba(0,219,233,0.70)' : 'rgba(183,196,255,0.25)'
  const playerColor = active ? '#00dbe9'              : 'rgba(183,196,255,0.30)'
  const arrowColor  = active ? '#0052ff'              : 'rgba(183,196,255,0.18)'
  const zoneFill    = active ? 'rgba(0,219,233,0.07)' : 'transparent'

  const W = 76, H = 106, X = 2, Y = 2
  const midY   = Y + H / 2
  const midX   = X + W / 2
  const svcTop = Y + H * 0.31
  const svcBot = Y + H * 0.69

  const playerR = { x: midX + W * 0.27, y: Y + H * 0.82 }
  const playerL = { x: midX - W * 0.27, y: Y + H * 0.82 }
  const targetL = { x: midX - W * 0.27, y: Y + H * 0.18 }
  const targetR = { x: midX + W * 0.27, y: Y + H * 0.18 }

  function Arrow({ from, to }: { from: { x: number; y: number }; to: { x: number; y: number } }) {
    const dx = to.x - from.x, dy = to.y - from.y
    const len = Math.sqrt(dx * dx + dy * dy)
    const ux = dx / len, uy = dy / len
    return (
      <line
        x1={from.x + ux * 9} y1={from.y + uy * 9}
        x2={to.x   - ux * 5} y2={to.y   - uy * 5}
        stroke={arrowColor} strokeWidth="1.8" strokeLinecap="round"
        strokeDasharray="4 3" markerEnd={`url(#ah-${side})`}
      />
    )
  }

  return (
    <svg width="64" height="88" viewBox="0 0 80 110" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <marker id={`ah-${side}`} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill={arrowColor} />
        </marker>
      </defs>

      {/* Court */}
      <rect x={X} y={Y} width={W} height={H} rx="2" fill={courtFill} stroke={lineColor} strokeWidth="1.5" />

      {/* Zone highlight */}
      {side !== 'both' && (
        <rect
          x={side === 'right' ? midX + 1 : X + 1}
          y={midY + 1} width={W / 2 - 2} height={H / 2 - 2}
          fill={zoneFill}
        />
      )}

      {/* Lines */}
      <line x1={midX} y1={Y} x2={midX} y2={Y + H} stroke={lineColor} strokeWidth="0.8" strokeDasharray="4 2" />
      <line x1={X} y1={svcTop} x2={X + W} y2={svcTop} stroke={lineColor} strokeWidth="0.8" />
      <line x1={X} y1={svcBot} x2={X + W} y2={svcBot} stroke={lineColor} strokeWidth="0.8" />

      {/* Net */}
      <rect x={X} y={midY - 2} width={W} height="4" rx="1" fill={netColor} />

      {/* Arrows */}
      {(side === 'right' || side === 'both') && <Arrow from={playerR} to={targetL} />}
      {(side === 'left'  || side === 'both') && <Arrow from={playerL} to={targetR} />}

      {/* Players */}
      {(side === 'right' || side === 'both') && (
        <g>
          <circle cx={playerR.x} cy={playerR.y} r="6" fill={playerColor} />
          <circle cx={playerR.x} cy={playerR.y} r="3" fill="white" opacity="0.20" />
        </g>
      )}
      {(side === 'left' || side === 'both') && (
        <g>
          <circle cx={playerL.x} cy={playerL.y} r="6" fill={playerColor} />
          <circle cx={playerL.x} cy={playerL.y} r="3" fill="white" opacity="0.20" />
        </g>
      )}

      {/* Targets */}
      {(side === 'right' || side === 'both') && (
        <circle cx={targetL.x} cy={targetL.y} r="2.5" fill={active ? '#00dbe9' : arrowColor} opacity="0.70" />
      )}
      {(side === 'left'  || side === 'both') && (
        <circle cx={targetR.x} cy={targetR.y} r="2.5" fill={active ? '#00dbe9' : arrowColor} opacity="0.70" />
      )}
    </svg>
  )
}

// ── Data ──────────────────────────────────────────────────────────────────────
const POSITIONS: { value: Position; label: string; sublabel: string; side: 'right' | 'left' | 'both' }[] = [
  { value: 'drive', label: 'Drive', sublabel: 'lado derecho',   side: 'right' },
  { value: 'reves', label: 'Revés', sublabel: 'lado izquierdo', side: 'left'  },
  { value: 'ambas', label: 'Ambas', sublabel: 'los dos lados',  side: 'both'  },
]

const LEVELS: { value: Level; label: string }[] = [
  { value: 'avanzado',    label: 'Avanzado' },
  { value: 'cuarta',      label: '4ta' },
  { value: 'quinta',      label: '5ta' },
  { value: 'sexta_mas',   label: '6ta+' },
  { value: 'sexta',       label: '6ta' },
  { value: 'septima_mas', label: '7ma+' },
  { value: 'septima',     label: '7ma' },
  { value: 'octava',      label: '8va' },
]

// ── Shared style tokens ───────────────────────────────────────────────────────
const FONT_LABEL: React.CSSProperties = {
  display: 'block',
  fontFamily: 'var(--font-montserrat), sans-serif',
  fontWeight: 700,
  fontSize: '0.70rem',
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  color: 'rgba(195,197,217,0.70)',
  marginBottom: '0.625rem',
}

const INPUT_BASE: React.CSSProperties = {
  width: '100%',
  padding: '0.625rem 0.875rem',
  borderRadius: '8px',
  border: '1px solid rgba(183,196,255,0.15)',
  background: 'rgba(5,20,36,0.60)',
  fontSize: '0.875rem',
  fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
  color: '#d4e4fa',
  outline: 'none',
  boxSizing: 'border-box' as const,
  transition: 'border-color 0.15s, box-shadow 0.15s',
}

// ── Component ─────────────────────────────────────────────────────────────────
export function OnboardingForm({ defaultName }: { defaultName: string }) {
  const router = useRouter()
  const [nickname, setNickname] = useState(defaultName)
  const [phone,    setPhone]    = useState('')
  const [position, setPosition] = useState<Position | null>(null)
  const [level,    setLevel]    = useState<Level | null>(null)
  const [loading,  setLoading]  = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!nickname.trim()) return toast.error('Ingresá tu nombre o apodo')
    if (!position)        return toast.error('Elegí tu posición en cancha')
    if (!level)           return toast.error('Elegí tu nivel')

    setLoading(true)
    const res = await fetch('/api/player/onboarding', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nickname: nickname.trim(),
        phone: phone.trim() || null,
        courtPosition: position,
        playerLevel: level,
      }),
    })
    setLoading(false)

    if (!res.ok) {
      toast.error('Hubo un error. Intentá de nuevo.')
      return
    }
    router.push('/jugador')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>

      {/* ── Nombre / Apodo ─── */}
      <div>
        <label htmlFor="ob-nickname" style={FONT_LABEL}>Nombre o apodo</label>
        <input
          id="ob-nickname"
          type="text"
          value={nickname}
          onChange={e => setNickname(e.target.value)}
          placeholder="¿Cómo te conocen en la cancha?"
          maxLength={40}
          style={INPUT_BASE}
          onFocus={e => {
            e.currentTarget.style.borderColor = 'rgba(0,219,233,0.50)'
            e.currentTarget.style.boxShadow = '0 0 0 3px rgba(0,219,233,0.10)'
          }}
          onBlur={e => {
            e.currentTarget.style.borderColor = 'rgba(183,196,255,0.15)'
            e.currentTarget.style.boxShadow = 'none'
          }}
          required
          autoComplete="name"
        />
      </div>

      {/* ── Teléfono ─── */}
      <div>
        <label htmlFor="ob-phone" style={FONT_LABEL}>
          Teléfono{' '}
          <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0, color: 'rgba(195,197,217,0.40)', fontSize: '0.65rem' }}>
            (opcional)
          </span>
        </label>
        <input
          id="ob-phone"
          type="tel"
          value={phone}
          onChange={e => setPhone(e.target.value)}
          placeholder="+54 9 351 000 0000"
          maxLength={25}
          style={INPUT_BASE}
          onFocus={e => {
            e.currentTarget.style.borderColor = 'rgba(0,219,233,0.50)'
            e.currentTarget.style.boxShadow = '0 0 0 3px rgba(0,219,233,0.10)'
          }}
          onBlur={e => {
            e.currentTarget.style.borderColor = 'rgba(183,196,255,0.15)'
            e.currentTarget.style.boxShadow = 'none'
          }}
          autoComplete="tel"
        />
      </div>

      {/* ── Posición en cancha ─── */}
      <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
        <legend style={FONT_LABEL}>Posición en cancha</legend>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.625rem' }}>
          {POSITIONS.map(p => {
            const active = position === p.value
            return (
              <button
                key={p.value}
                type="button"
                onClick={() => setPosition(p.value)}
                aria-pressed={active}
                style={{
                  padding: '0.625rem 0.375rem',
                  borderRadius: '10px',
                  border: active
                    ? '1.5px solid rgba(0,219,233,0.60)'
                    : '1px solid rgba(183,196,255,0.12)',
                  background: active
                    ? 'rgba(0,219,233,0.07)'
                    : 'rgba(5,20,36,0.40)',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.5rem',
                  transition: 'border-color 0.15s, background 0.15s, box-shadow 0.15s',
                  boxShadow: active ? '0 0 16px rgba(0,219,233,0.15)' : 'none',
                  outline: 'none',
                }}
                onFocus={e => { if (!active) e.currentTarget.style.borderColor = 'rgba(0,219,233,0.30)' }}
                onBlur={e => { if (!active) e.currentTarget.style.borderColor = 'rgba(183,196,255,0.12)' }}
              >
                <CourtView side={p.side} active={active} />
                <span style={{
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  fontFamily: 'var(--font-montserrat), sans-serif',
                  color: active ? '#00dbe9' : '#c3c5d9',
                  transition: 'color 0.15s',
                }}>
                  {p.label}
                </span>
                <span style={{
                  fontSize: '0.60rem',
                  lineHeight: 1.3,
                  textAlign: 'center',
                  fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
                  color: active ? 'rgba(0,219,233,0.65)' : 'rgba(195,197,217,0.45)',
                  transition: 'color 0.15s',
                }}>
                  {p.sublabel}
                </span>
              </button>
            )
          })}
        </div>
      </fieldset>

      {/* ── Nivel / Categoría ─── */}
      <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
        <legend style={FONT_LABEL}>Nivel / Categoría</legend>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '0.5rem' }}>
          {LEVELS.map(l => {
            const active = level === l.value
            return (
              <button
                key={l.value}
                type="button"
                onClick={() => setLevel(l.value)}
                aria-pressed={active}
                style={{
                  padding: '0.5rem 0.25rem',
                  borderRadius: '8px',
                  border: active
                    ? '1.5px solid rgba(0,82,255,0.70)'
                    : '1px solid rgba(183,196,255,0.12)',
                  background: active
                    ? '#0052ff'
                    : 'rgba(5,20,36,0.40)',
                  cursor: 'pointer',
                  textAlign: 'center',
                  transition: 'background 0.15s, border-color 0.15s, box-shadow 0.15s',
                  boxShadow: active ? '0 0 12px rgba(0,82,255,0.35)' : 'none',
                  outline: 'none',
                }}
                onFocus={e => { if (!active) e.currentTarget.style.borderColor = 'rgba(0,82,255,0.40)' }}
                onBlur={e => { if (!active) e.currentTarget.style.borderColor = 'rgba(183,196,255,0.12)' }}
              >
                <span style={{
                  fontSize: '0.8125rem',
                  fontWeight: 700,
                  fontFamily: 'var(--font-montserrat), sans-serif',
                  color: active ? '#ffffff' : '#c3c5d9',
                  transition: 'color 0.15s',
                }}>
                  {l.label}
                </span>
              </button>
            )
          })}
        </div>
      </fieldset>

      {/* ── CTA ─── */}
      <button
        type="submit"
        disabled={loading}
        style={{
          marginTop: '0.5rem',
          width: '100%',
          padding: '0.75rem',
          borderRadius: '8px',
          background: loading ? 'rgba(0,82,255,0.38)' : '#0052ff',
          color: '#ffffff',
          fontFamily: 'var(--font-montserrat), sans-serif',
          fontWeight: 700,
          fontSize: '0.9375rem',
          letterSpacing: '0.04em',
          border: 'none',
          cursor: loading ? 'not-allowed' : 'pointer',
          transition: 'background 0.15s, box-shadow 0.15s',
          boxShadow: loading ? 'none' : '0 0 20px rgba(0,82,255,0.35)',
          outline: 'none',
        }}
        onMouseEnter={e => { if (!loading) e.currentTarget.style.background = 'rgba(0,82,255,0.85)' }}
        onMouseLeave={e => { if (!loading) e.currentTarget.style.background = '#0052ff' }}
        onFocus={e => { e.currentTarget.style.outline = '2px solid #00dbe9'; e.currentTarget.style.outlineOffset = '2px' }}
        onBlur={e => { e.currentTarget.style.outline = 'none' }}
      >
        {loading ? <TennisBallLoader variant="inline" label="Guardando…" /> : 'Empezar a jugar →'}
      </button>

    </form>
  )
}
