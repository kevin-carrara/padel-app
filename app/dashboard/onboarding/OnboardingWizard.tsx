'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Check } from '@phosphor-icons/react'
import { TennisBallLoader } from '@/components/ui/TennisBallLoader'

const DAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

type DaySchedule = {
  active: boolean
  openTime: string
  closeTime: string
  slotDuration: number
}

const TIME_OPTIONS = [
  ...Array.from({ length: 16 }, (_, i) => {
    const hour = 8 + i
    return `${String(hour).padStart(2, '0')}:00`
  }),
  '00:00',
  '01:00',
]

const SLOT_OPTIONS = [
  { value: 60, label: '1 hora' },
  { value: 90, label: '1:30 hs' },
  { value: 120, label: '2 horas' },
]

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

function defaultSchedules(): DaySchedule[] {
  return DAYS.map((_, i) => ({
    active: i >= 1 && i <= 6,
    openTime: '08:00',
    closeTime: '01:00',
    slotDuration: 90,
  }))
}

interface Props {
  userId: string
  existingClubId?: string
  existingClubName?: string
}

/* ── Shared style tokens ── */
const GLASS: React.CSSProperties = {
  background: 'var(--lv-bg-card)',
  backdropFilter: 'var(--lv-glass)',
  WebkitBackdropFilter: 'var(--lv-glass)',
  border: '1px solid var(--lv-border-md)',
  borderRadius: '1.25rem',
  padding: '2rem',
}

const LABEL_STYLE: React.CSSProperties = {
  display: 'block',
  fontFamily: 'var(--font-montserrat),sans-serif',
  fontWeight: 700, fontSize: '0.70rem',
  letterSpacing: '0.12em', textTransform: 'uppercase',
  color: 'var(--lv-text-dim)', marginBottom: '0.5rem',
}

const INPUT_STYLE: React.CSSProperties = {
  display: 'block', width: '100%', boxSizing: 'border-box',
  padding: '0.625rem 0.875rem', borderRadius: '8px',
  border: '1px solid var(--lv-border-md)',
  background: 'var(--lv-bg-card-deep)', fontSize: '0.875rem',
  color: 'var(--lv-text)', fontFamily: 'var(--font-inter),sans-serif',
  outline: 'none', colorScheme: 'dark',
  transition: 'border-color 0.15s',
}

const BTN_PRIMARY: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  gap: '0.5rem', padding: '0.625rem 1.5rem',
  background: 'var(--lv-action)', color: '#fff',
  fontFamily: 'var(--font-montserrat),sans-serif', fontWeight: 700,
  fontSize: '0.875rem', borderRadius: '9999px', border: 'none', cursor: 'pointer',
  boxShadow: '0 0 14px rgba(0,82,255,0.30)', transition: 'filter 0.2s',
}

const BTN_GHOST: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  gap: '0.5rem', padding: '0.625rem 1.5rem',
  background: 'transparent', color: 'var(--lv-text-muted)',
  fontFamily: 'var(--font-montserrat),sans-serif', fontWeight: 600,
  fontSize: '0.875rem', borderRadius: '9999px',
  border: '1px solid var(--lv-border-md)', cursor: 'pointer',
  transition: 'border-color 0.15s, color 0.15s',
}

export default function OnboardingWizard({ userId, existingClubId, existingClubName }: Props) {
  const router = useRouter()
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [loading, setLoading] = useState(false)

  const [clubId, setClubId] = useState(existingClubId ?? '')
  const [clubForm, setClubForm] = useState({
    name: existingClubName ?? '',
    slug: existingClubId ? '' : (existingClubName ? slugify(existingClubName) : ''),
    address: '',
    phone: '',
  })

  const [courtId, setCourtId] = useState('')
  const [courtForm, setCourtForm] = useState({
    name: 'Cancha 1',
    surface: 'cristal',
    isIndoor: false,
    pricePerHour: '',
  })

  const [schedules, setSchedules] = useState<DaySchedule[]>(defaultSchedules())

  function updateDaySchedule(dayIndex: number, patch: Partial<DaySchedule>) {
    setSchedules(prev => prev.map((d, i) => i === dayIndex ? { ...d, ...patch } : d))
  }

  async function handleStep1(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    try {
      if (existingClubId) {
        const res = await fetch(`/api/clubs/${existingClubId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: clubForm.name, address: clubForm.address || undefined, phone: clubForm.phone || undefined }),
        })
        if (!res.ok) { toast.error('Error al actualizar el club'); return }
        setClubId(existingClubId)
      } else {
        const res = await fetch('/api/clubs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: clubForm.name, slug: clubForm.slug, address: clubForm.address || undefined, phone: clubForm.phone || undefined }),
        })
        if (!res.ok) {
          const err = await res.json()
          toast.error(err.error ?? 'Error al crear el club')
          return
        }
        const { club } = await res.json()
        setClubId(club.id)
        const profileRes = await fetch('/api/profile', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ clubId: club.id }),
        })
        if (!profileRes.ok) { toast.error('Error al vincular el club'); return }
      }
      setStep(2)
    } finally {
      setLoading(false)
    }
  }

  async function handleStep2(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!clubId) { toast.error('Club no configurado'); return }
    setLoading(true)
    try {
      const res = await fetch('/api/courts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...courtForm, clubId, pricePerHour: Number(courtForm.pricePerHour) }),
      })
      if (!res.ok) { toast.error('Error al crear la cancha'); return }
      const { court } = await res.json()
      setCourtId(court.id)
      setStep(3)
    } finally {
      setLoading(false)
    }
  }

  async function handleStep3() {
    if (!courtId) { toast.error('Cancha no configurada'); return }
    const activeDays = schedules
      .map((d, i) => ({ ...d, dayOfWeek: i }))
      .filter(d => d.active)
      .map(({ dayOfWeek, openTime, closeTime, slotDuration }) => ({ dayOfWeek, openTime, closeTime, slotDuration }))

    if (activeDays.length === 0) { toast.error('Seleccioná al menos un día'); return }

    setLoading(true)
    try {
      const res = await fetch(`/api/courts/${courtId}/schedules`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ schedules: activeDays }),
      })
      if (!res.ok) { toast.error('Error al guardar horarios'); return }
      toast.success('¡Club configurado con éxito!')
      router.push('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  const steps = [
    { num: 1, label: 'Tu Club' },
    { num: 2, label: 'Primera Cancha' },
    { num: 3, label: 'Horarios' },
  ]

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', padding: '2.5rem 1rem' }}>

      {/* ── Stepper ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '2.5rem' }}>
        {steps.map((s, idx) => (
          <div key={s.num} style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem' }}>
              <div style={{
                width: '2rem', height: '2rem', borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-montserrat),sans-serif', fontWeight: 800, fontSize: '0.8rem',
                background: step >= s.num ? 'var(--lv-action)' : 'rgba(183,196,255,0.08)',
                color: step >= s.num ? '#fff' : 'var(--lv-text-dim)',
                boxShadow: step >= s.num ? '0 0 12px rgba(0,82,255,0.30)' : 'none',
                transition: 'all 0.2s',
              }}>
                {step > s.num ? <Check size={14} /> : s.num}
              </div>
              <span style={{
                fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase',
                letterSpacing: '0.08em', fontFamily: 'var(--font-montserrat),sans-serif',
                color: step >= s.num ? 'var(--lv-primary)' : 'var(--lv-text-dim)',
              }}>
                {s.label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div style={{
                width: '5rem', height: '2px', margin: '0 0.5rem', marginBottom: '1.2rem',
                background: step > s.num ? 'var(--lv-action)' : 'var(--lv-border-md)',
                transition: 'background 0.2s',
              }} />
            )}
          </div>
        ))}
      </div>

      {/* ── Step 1: Club ── */}
      {step === 1 && (
        <div style={GLASS}>
          <p style={{
            fontFamily: 'var(--font-montserrat),sans-serif', fontWeight: 700,
            fontSize: '0.65rem', letterSpacing: '0.12em', textTransform: 'uppercase',
            color: 'var(--lv-accent)', marginBottom: '0.25rem',
          }}>
            Paso 1
          </p>
          <h2 style={{
            fontFamily: 'var(--font-montserrat),sans-serif', fontSize: '1.375rem',
            fontWeight: 800, color: 'var(--lv-text)', marginBottom: '0.5rem',
          }}>
            Configurá tu club
          </h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--lv-text-muted)', fontFamily: 'var(--font-inter),sans-serif', marginBottom: '1.75rem', lineHeight: 1.6 }}>
            Ingresá los datos básicos de tu club de pádel.
          </p>
          <form onSubmit={handleStep1}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <label style={LABEL_STYLE}>Nombre del club *</label>
                <input
                  required style={INPUT_STYLE}
                  value={clubForm.name}
                  onChange={e => {
                    const name = e.target.value
                    setClubForm(prev => ({ ...prev, name, slug: existingClubId ? prev.slug : slugify(name) }))
                  }}
                  placeholder="Mi Club de Pádel"
                  onFocus={e => (e.currentTarget.style.borderColor = 'var(--lv-accent)')}
                  onBlur={e => (e.currentTarget.style.borderColor = 'var(--lv-border-md)')}
                />
              </div>
              {!existingClubId && (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <label style={LABEL_STYLE}>URL pública</label>
                  <div style={{
                    display: 'flex', alignItems: 'center',
                    background: 'var(--lv-bg-card-deep)', borderRadius: '8px',
                    border: '1px solid var(--lv-border-md)', overflow: 'hidden',
                    padding: '0 0.75rem',
                  }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--lv-text-dim)', fontFamily: 'var(--font-inter),sans-serif', whiteSpace: 'nowrap' }}>
                      AJClubPadel.com/
                    </span>
                    <input
                      style={{ ...INPUT_STYLE, border: 'none', background: 'transparent', paddingLeft: '0.25rem', flex: 1 }}
                      value={clubForm.slug}
                      onChange={e => setClubForm(prev => ({ ...prev, slug: e.target.value }))}
                      placeholder="mi-club"
                    />
                  </div>
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <label style={LABEL_STYLE}>Dirección</label>
                <input
                  style={INPUT_STYLE} value={clubForm.address}
                  onChange={e => setClubForm(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="Av. Siempre Viva 742"
                  onFocus={e => (e.currentTarget.style.borderColor = 'var(--lv-accent)')}
                  onBlur={e => (e.currentTarget.style.borderColor = 'var(--lv-border-md)')}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <label style={LABEL_STYLE}>Teléfono</label>
                <input
                  style={INPUT_STYLE} value={clubForm.phone}
                  onChange={e => setClubForm(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="+54 351 000-0000"
                  onFocus={e => (e.currentTarget.style.borderColor = 'var(--lv-accent)')}
                  onBlur={e => (e.currentTarget.style.borderColor = 'var(--lv-border-md)')}
                />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
              <button type="submit" disabled={loading} style={{ ...BTN_PRIMARY, opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
                onMouseEnter={e => { if (!loading) e.currentTarget.style.filter = 'brightness(1.15)' }}
                onMouseLeave={e => { e.currentTarget.style.filter = 'brightness(1)' }}
              >
                {loading ? <TennisBallLoader variant="inline" label="Guardando…" /> : 'Siguiente →'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Step 2: Cancha ── */}
      {step === 2 && (
        <div style={GLASS}>
          <p style={{
            fontFamily: 'var(--font-montserrat),sans-serif', fontWeight: 700,
            fontSize: '0.65rem', letterSpacing: '0.12em', textTransform: 'uppercase',
            color: 'var(--lv-accent)', marginBottom: '0.25rem',
          }}>
            Paso 2
          </p>
          <h2 style={{ fontFamily: 'var(--font-montserrat),sans-serif', fontSize: '1.375rem', fontWeight: 800, color: 'var(--lv-text)', marginBottom: '0.5rem' }}>
            Tu primera cancha
          </h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--lv-text-muted)', fontFamily: 'var(--font-inter),sans-serif', marginBottom: '1.75rem', lineHeight: 1.6 }}>
            Configurá los detalles de tu primera cancha de pádel.
          </p>
          <form onSubmit={handleStep2}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <label style={LABEL_STYLE}>Nombre de la cancha *</label>
                <input required style={INPUT_STYLE} value={courtForm.name}
                  onChange={e => setCourtForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Cancha 1"
                  onFocus={e => (e.currentTarget.style.borderColor = 'var(--lv-accent)')}
                  onBlur={e => (e.currentTarget.style.borderColor = 'var(--lv-border-md)')}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <label style={LABEL_STYLE}>Superficie</label>
                  <select style={INPUT_STYLE} value={courtForm.surface}
                    onChange={e => setCourtForm(prev => ({ ...prev, surface: e.target.value }))}
                  >
                    <option value="cristal">Cristal</option>
                    <option value="moqueta">Moqueta</option>
                    <option value="cemento">Cemento</option>
                  </select>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <label style={LABEL_STYLE}>Precio por turno ($) *</label>
                  <input required type="number" style={INPUT_STYLE} value={courtForm.pricePerHour}
                    onChange={e => setCourtForm(prev => ({ ...prev, pricePerHour: e.target.value }))}
                    placeholder="8000"
                    onFocus={e => (e.currentTarget.style.borderColor = 'var(--lv-accent)')}
                    onBlur={e => (e.currentTarget.style.borderColor = 'var(--lv-border-md)')}
                  />
                </div>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', cursor: 'pointer' }}>
                <input
                  type="checkbox" checked={courtForm.isIndoor}
                  onChange={e => setCourtForm(prev => ({ ...prev, isIndoor: e.target.checked }))}
                  style={{ accentColor: 'var(--lv-action)', width: '16px', height: '16px' }}
                />
                <span style={{ fontSize: '0.875rem', color: 'var(--lv-text-muted)', fontWeight: 600, fontFamily: 'var(--font-inter),sans-serif' }}>
                  ¿Techada?
                </span>
              </label>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.5rem' }}>
              <button type="button" onClick={() => setStep(1)} style={BTN_GHOST}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--lv-primary)'; e.currentTarget.style.color = 'var(--lv-primary)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--lv-border-md)'; e.currentTarget.style.color = 'var(--lv-text-muted)' }}
              >
                ← Atrás
              </button>
              <button type="submit" disabled={loading} style={{ ...BTN_PRIMARY, opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
                onMouseEnter={e => { if (!loading) e.currentTarget.style.filter = 'brightness(1.15)' }}
                onMouseLeave={e => { e.currentTarget.style.filter = 'brightness(1)' }}
              >
                {loading ? <TennisBallLoader variant="inline" label="Guardando…" /> : 'Siguiente →'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Step 3: Horarios ── */}
      {step === 3 && (
        <div style={GLASS}>
          <p style={{
            fontFamily: 'var(--font-montserrat),sans-serif', fontWeight: 700,
            fontSize: '0.65rem', letterSpacing: '0.12em', textTransform: 'uppercase',
            color: 'var(--lv-accent)', marginBottom: '0.25rem',
          }}>
            Paso 3
          </p>
          <h2 style={{ fontFamily: 'var(--font-montserrat),sans-serif', fontSize: '1.375rem', fontWeight: 800, color: 'var(--lv-text)', marginBottom: '0.5rem' }}>
            Horarios de apertura
          </h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--lv-text-muted)', fontFamily: 'var(--font-inter),sans-serif', marginBottom: '1.75rem', lineHeight: 1.6 }}>
            Configurá los horarios de operación de tu cancha.
          </p>

          {/* Day toggles */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
            {DAYS.map((day, di) => (
              <button
                key={di} type="button"
                onClick={() => updateDaySchedule(di, { active: !schedules[di].active })}
                style={{
                  background: schedules[di].active ? 'var(--lv-action)' : 'transparent',
                  color: schedules[di].active ? '#fff' : 'var(--lv-text-muted)',
                  border: `1px solid ${schedules[di].active ? 'var(--lv-action)' : 'var(--lv-border-md)'}`,
                  borderRadius: '9999px', fontWeight: 600, fontSize: '0.75rem',
                  padding: '0.3rem 0.85rem', cursor: 'pointer',
                  fontFamily: 'var(--font-montserrat),sans-serif',
                  boxShadow: schedules[di].active ? '0 0 10px rgba(0,82,255,0.25)' : 'none',
                  transition: 'all 0.15s',
                }}
              >
                {day}
              </button>
            ))}
          </div>

          {/* Active day rows */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
            {DAYS.map((day, di) => {
              if (!schedules[di].active) return null
              return (
                <div key={di} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--lv-primary)', fontFamily: 'var(--font-montserrat),sans-serif', width: '2.5rem' }}>
                    {day}
                  </span>
                  {[
                    { label: 'Apertura', key: 'openTime' as const, options: TIME_OPTIONS },
                    { label: 'Cierre',   key: 'closeTime' as const, options: TIME_OPTIONS },
                  ].map(({ label, key, options }) => (
                    <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <label style={{ fontSize: '0.75rem', color: 'var(--lv-text-dim)', fontFamily: 'var(--font-inter),sans-serif' }}>{label}</label>
                      <select
                        style={{ ...INPUT_STYLE, padding: '0.3rem 0.5rem', fontSize: '0.82rem', width: 'auto' }}
                        value={schedules[di][key]}
                        onChange={e => updateDaySchedule(di, { [key]: e.target.value })}
                      >
                        {options.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                  ))}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <label style={{ fontSize: '0.75rem', color: 'var(--lv-text-dim)', fontFamily: 'var(--font-inter),sans-serif' }}>Turno</label>
                    <select
                      style={{ ...INPUT_STYLE, padding: '0.3rem 0.5rem', fontSize: '0.82rem', width: 'auto' }}
                      value={schedules[di].slotDuration}
                      onChange={e => updateDaySchedule(di, { slotDuration: Number(e.target.value) })}
                    >
                      {SLOT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>
                </div>
              )
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button type="button" onClick={() => setStep(2)} style={BTN_GHOST}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--lv-primary)'; e.currentTarget.style.color = 'var(--lv-primary)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--lv-border-md)'; e.currentTarget.style.color = 'var(--lv-text-muted)' }}
            >
              ← Atrás
            </button>
            <button
              onClick={handleStep3} disabled={loading}
              style={{ ...BTN_PRIMARY, padding: '0.625rem 2rem', opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.filter = 'brightness(1.15)' }}
              onMouseLeave={e => { e.currentTarget.style.filter = 'brightness(1)' }}
            >
              {loading ? <TennisBallLoader variant="inline" label="Guardando…" /> : 'Completar configuración ✓'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
