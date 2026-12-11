'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { TennisBallLoader } from '@/components/ui/TennisBallLoader'
import { CourtPositionView } from '@/components/features/player/CourtPositionView'

// ── Types ─────────────────────────────────────────────────────────────────────
type Position = 'drive' | 'reves' | 'ambas'
type Level = 'avanzado' | 'cuarta' | 'quinta' | 'sexta_mas' | 'sexta' | 'septima_mas' | 'septima' | 'octava'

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
                <CourtPositionView side={p.side} active={active} />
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
