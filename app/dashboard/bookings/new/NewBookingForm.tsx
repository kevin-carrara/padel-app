'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import type { TimeSlot } from '@/types'
import {
  CourtBasketball,
  CalendarDots,
  User,
  CalendarBlank,
  Timer,
  Racquet,
  Clock,
} from '@phosphor-icons/react'

// ── Types ─────────────────────────────────────────────────────────────────────
type CourtOption = {
  id: string
  name: string
  pricePerHour: number
}

// ── Constants ─────────────────────────────────────────────────────────────────
const DURATIONS = [
  { label: '60 min', value: 60 },
  { label: '90 min', value: 90 },
  { label: '2 hs',  value: 120 },
]

// ── Helpers (unchanged from original) ────────────────────────────────────────
function todayStr() {
  return new Date().toISOString().slice(0, 10)
}
function tomorrowStr() {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return d.toISOString().slice(0, 10)
}
function formatDateLabel(dateStr: string) {
  const d = new Date(dateStr + 'T12:00:00')
  return d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })
}
function isRangeAvailable(slots: TimeSlot[], startIndex: number, durationMin: number): boolean {
  if (slots.length === 0) return false
  const slotMin = slots.length > 1
    ? timeToMin(slots[1].start) - timeToMin(slots[0].start)
    : 60
  const slotsNeeded = Math.ceil(durationMin / slotMin)
  for (let i = startIndex; i < startIndex + slotsNeeded; i++) {
    if (i >= slots.length || !slots[i].available) return false
  }
  return true
}
function timeToMin(t: string) {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}
function minToTime(min: number) {
  return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`
}

// ── Design tokens ─────────────────────────────────────────────────────────────
const GLASS: React.CSSProperties = {
  background: 'rgba(18,33,49,0.55)',
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
  border: '1px solid rgba(183,196,255,0.09)',
  borderRadius: '1rem',
  padding: '1.5rem',
}

const SECTION_HDR: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.625rem',
  fontFamily: 'var(--font-montserrat), sans-serif',
  fontWeight: 700,
  fontSize: '0.8125rem',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: '#c3c5d9',
  marginBottom: '1.25rem',
}

const SECTION_BADGE: React.CSSProperties = {
  width: '28px',
  height: '28px',
  background: 'linear-gradient(135deg, #0052ff 0%, #0041cc 100%)',
  borderRadius: '8px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  boxShadow: '0 0 12px rgba(0,82,255,0.28)',
}

const INPUT_BASE: React.CSSProperties = {
  width: '100%',
  padding: '0.65rem 0.875rem',
  borderRadius: '8px',
  border: '1px solid rgba(183,196,255,0.15)',
  background: 'rgba(5,20,36,0.60)',
  fontSize: '0.875rem',
  fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
  color: '#d4e4fa',
  outline: 'none',
  boxSizing: 'border-box' as const,
  transition: 'border-color 0.15s, box-shadow 0.15s',
  colorScheme: 'dark' as const,
}

const FIELD_LABEL: React.CSSProperties = {
  display: 'block',
  fontFamily: 'var(--font-montserrat), sans-serif',
  fontWeight: 700,
  fontSize: '0.65rem',
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  color: 'rgba(195,197,217,0.55)',
  marginBottom: '0.5rem',
}

function onFocusInput(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
  e.currentTarget.style.borderColor = 'rgba(0,219,233,0.45)'
  e.currentTarget.style.boxShadow = '0 0 0 3px rgba(0,219,233,0.09)'
}
function onBlurInput(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
  e.currentTarget.style.borderColor = 'rgba(183,196,255,0.15)'
  e.currentTarget.style.boxShadow = 'none'
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function NewBookingForm({ courts }: { courts: CourtOption[] }) {
  const router = useRouter()

  // ── State (identical to original) ──
  const [courtId,      setCourtId]      = useState(courts[0]?.id ?? '')
  const [date,         setDate]         = useState(todayStr())
  const [durationMin,  setDurationMin]  = useState(60)
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null)
  const [playerName,   setPlayerName]   = useState('')
  const [playerPhone,  setPlayerPhone]  = useState('')
  const [notes,        setNotes]        = useState('')
  const [slots,        setSlots]        = useState<TimeSlot[]>([])
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [submitting,   setSubmitting]   = useState(false)

  const selectedCourt = courts.find(c => c.id === courtId)

  // ── Availability fetch (unchanged) ──
  const loadSlots = useCallback(async (cId: string, d: string) => {
    if (!cId || !d) return
    setSlotsLoading(true)
    setSelectedSlot(null)
    try {
      const res = await fetch(`/api/courts/${cId}/availability?date=${d}`)
      const data = await res.json()
      setSlots(data.slots ?? [])
    } catch {
      setSlots([])
    } finally {
      setSlotsLoading(false)
    }
  }, [])

  useEffect(() => { loadSlots(courtId, date) }, [courtId, date, loadSlots])
  useEffect(() => { setSelectedSlot(null) },    [durationMin])

  // ── Derived values ──
  const selectedSlotIndex = slots.findIndex(s => s.start === selectedSlot)
  const slotMin  = slots.length > 1 ? timeToMin(slots[1].start) - timeToMin(slots[0].start) : 60
  const endTime  = selectedSlot ? minToTime(timeToMin(selectedSlot) + durationMin) : null
  const totalPrice = selectedCourt ? selectedCourt.pricePerHour * (durationMin / 60) : 0
  const canSubmit  = !submitting && !!selectedSlot && !!playerName.trim()

  // ── Submit (unchanged) ──
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!courtId || !selectedSlot || !playerName.trim()) return
    setSubmitting(true)

    const start = new Date(`${date}T${selectedSlot}:00`)
    const end   = new Date(`${date}T${endTime}:00`)

    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        courtId,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        playerName: playerName.trim(),
        playerPhone: playerPhone.trim() || undefined,
        notes: notes.trim() || undefined,
      }),
    })

    const payload = await res.json()
    if (!res.ok) {
      toast.error(typeof payload.error === 'string' ? payload.error : 'No se pudo crear la reserva')
      setSubmitting(false)
      return
    }

    toast.success('¡Reserva creada!')
    router.push('/dashboard/bookings')
    router.refresh()
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <form
      onSubmit={handleSubmit}
      style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
    >

      {/* ── 1. Cancha ── */}
      <div style={GLASS}>
        <div style={SECTION_HDR}>
          <span style={SECTION_BADGE} aria-hidden="true">
            <CourtBasketball size={14} color="#fff" weight="fill" />
          </span>
          Elegí la cancha
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(148px, 1fr))',
          gap: '0.625rem',
        }}>
          {courts.map(c => {
            const active = courtId === c.id
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCourtId(c.id)}
                aria-pressed={active}
                style={{
                  padding: '0.875rem 1rem',
                  borderRadius: '10px',
                  border: active
                    ? '1.5px solid rgba(0,219,233,0.55)'
                    : '1px solid rgba(183,196,255,0.10)',
                  background: active
                    ? 'rgba(0,219,233,0.07)'
                    : 'rgba(5,20,36,0.45)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'border-color 0.15s, background 0.15s, box-shadow 0.15s',
                  boxShadow: active ? '0 0 16px rgba(0,219,233,0.12)' : 'none',
                  outline: 'none',
                }}
                onFocus={e => { if (!active) e.currentTarget.style.borderColor = 'rgba(0,219,233,0.30)' }}
                onBlur={e => { if (!active) e.currentTarget.style.borderColor = 'rgba(183,196,255,0.10)' }}
              >
                <p style={{
                  fontFamily: 'var(--font-montserrat), sans-serif',
                  fontWeight: 700, fontSize: '0.875rem',
                  color: active ? '#00dbe9' : '#d4e4fa',
                  marginBottom: '0.25rem',
                  transition: 'color 0.15s',
                }}>
                  {c.name}
                </p>
                <p style={{
                  fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
                  fontSize: '0.75rem',
                  color: active ? 'rgba(0,219,233,0.65)' : 'rgba(195,197,217,0.40)',
                  transition: 'color 0.15s',
                }}>
                  ${c.pricePerHour.toLocaleString('es-AR')}/h
                </p>
              </button>
            )
          })}
        </div>
      </div>

      {/* ── 2. Fecha y horario ── */}
      <div style={GLASS}>
        <div style={SECTION_HDR}>
          <span style={SECTION_BADGE} aria-hidden="true">
            <CalendarDots size={14} color="#fff" weight="fill" />
          </span>
          Fecha y horario
        </div>

        {/* Date + quick chips + duration chips */}
        <div style={{
          display: 'flex', flexWrap: 'wrap', gap: '0.75rem',
          marginBottom: '1.25rem', alignItems: 'flex-end',
        }}>
          {/* Date input */}
          <div style={{ flex: '1 1 160px' }}>
            <label htmlFor="nb-date" style={FIELD_LABEL}>Fecha</label>
            <input
              id="nb-date"
              type="date"
              value={date}
              min={todayStr()}
              onChange={e => setDate(e.target.value)}
              style={INPUT_BASE}
              onFocus={onFocusInput}
              onBlur={onBlurInput}
            />
          </div>

          {/* Quick date chips */}
          <div style={{ display: 'flex', gap: '0.4rem', paddingBottom: '2px' }}>
            {[{ label: 'Hoy', val: todayStr() }, { label: 'Mañana', val: tomorrowStr() }].map(({ label, val }) => {
              const active = date === val
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setDate(val)}
                  aria-pressed={active}
                  style={{
                    padding: '0.45rem 0.875rem', borderRadius: '99px',
                    border: active ? '1.5px solid #0052ff' : '1px solid rgba(183,196,255,0.15)',
                    background: active ? '#0052ff' : 'rgba(5,20,36,0.40)',
                    color: active ? '#fff' : 'rgba(195,197,217,0.55)',
                    fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
                    fontSize: '0.8rem', fontWeight: 600,
                    cursor: 'pointer', whiteSpace: 'nowrap',
                    transition: 'all 0.15s',
                    boxShadow: active ? '0 0 10px rgba(0,82,255,0.28)' : 'none',
                    outline: 'none',
                  }}
                >
                  {label}
                </button>
              )
            })}
          </div>

          {/* Duration chips */}
          <div style={{ display: 'flex', gap: '0.4rem', paddingBottom: '2px' }}>
            {DURATIONS.map(({ label, value }) => {
              const active = durationMin === value
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setDurationMin(value)}
                  aria-pressed={active}
                  style={{
                    padding: '0.45rem 0.875rem', borderRadius: '99px',
                    border: active ? '1.5px solid #0052ff' : '1px solid rgba(183,196,255,0.15)',
                    background: active ? '#0052ff' : 'rgba(5,20,36,0.40)',
                    color: active ? '#fff' : 'rgba(195,197,217,0.55)',
                    fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
                    fontSize: '0.8rem', fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                    boxShadow: active ? '0 0 10px rgba(0,82,255,0.28)' : 'none',
                    outline: 'none',
                  }}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Slot states */}
        {slotsLoading ? (
          <div style={{ padding: '2.5rem 0', textAlign: 'center' }}>
            <div style={{
              display: 'inline-block', width: '28px', height: '28px',
              border: '3px solid rgba(183,196,255,0.09)',
              borderTopColor: '#00dbe9',
              borderRadius: '50%',
              animation: 'nb-spin 0.7s linear infinite',
            }} />
            <p style={{
              fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
              fontSize: '0.8rem', color: 'rgba(195,197,217,0.35)', marginTop: '0.75rem',
            }}>
              Cargando disponibilidad…
            </p>
          </div>

        ) : slots.length === 0 ? (
          <div style={{
            padding: '2rem 1.5rem',
            background: 'rgba(5,20,36,0.40)',
            border: '1px solid rgba(183,196,255,0.07)',
            borderRadius: '10px', textAlign: 'center',
          }}>
            <Clock
              size={28}
              color="rgba(195,197,217,0.20)"
              weight="light"
              style={{ display: 'block', margin: '0 auto 0.75rem' }}
            />
            <p style={{
              fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
              fontSize: '0.875rem', color: 'rgba(195,197,217,0.40)', marginBottom: '0.25rem',
            }}>
              Sin horarios disponibles para{' '}
              <strong style={{ color: 'rgba(195,197,217,0.60)' }}>{formatDateLabel(date)}</strong>.
            </p>
            <p style={{
              fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
              fontSize: '0.8rem', color: 'rgba(195,197,217,0.28)',
            }}>
              Probá con otra fecha o duración.
            </p>
          </div>

        ) : (
          <>
            {/* Slot grid */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {slots.map((slot, i) => {
                const canBook   = isRangeAvailable(slots, i, durationMin)
                const isSelected = selectedSlot === slot.start
                const wouldCover = selectedSlot !== null
                  && i > selectedSlotIndex
                  && i < selectedSlotIndex + Math.ceil(durationMin / slotMin)

                // Determine visual state
                let bg         = 'rgba(5,20,36,0.55)'
                let borderClr  = 'rgba(183,196,255,0.15)'
                let textClr    = '#c3c5d9'
                let cursor     = 'pointer'
                let shadow     = 'none'
                let lineThru   = 'none'

                if (!slot.available) {
                  bg = 'rgba(183,196,255,0.03)'; borderClr = 'transparent'
                  textClr = 'rgba(195,197,217,0.18)'; cursor = 'default'; lineThru = 'line-through'
                } else if (isSelected) {
                  bg = '#0052ff'; borderClr = '#0052ff'; textClr = '#fff'
                  shadow = '0 0 14px rgba(0,82,255,0.40)'
                } else if (wouldCover) {
                  bg = 'rgba(0,82,255,0.12)'; borderClr = 'rgba(0,82,255,0.35)'; textClr = '#b7c4ff'
                } else if (!canBook) {
                  bg = 'rgba(183,196,255,0.03)'; borderClr = 'transparent'
                  textClr = 'rgba(195,197,217,0.18)'; cursor = 'default'
                }

                return (
                  <button
                    key={slot.start}
                    type="button"
                    disabled={!canBook && !slot.available}
                    onClick={() => canBook && setSelectedSlot(isSelected ? null : slot.start)}
                    title={
                      !slot.available ? 'Ocupado'
                      : !canBook ? `No hay ${durationMin} min disponibles desde aquí`
                      : ''
                    }
                    aria-pressed={isSelected}
                    style={{
                      padding: '0.45rem 0.7rem', borderRadius: '7px',
                      border: `1.5px solid ${borderClr}`,
                      background: bg, color: textClr,
                      fontFamily: 'var(--font-montserrat), sans-serif',
                      fontWeight: 600, fontSize: '0.775rem',
                      cursor, minWidth: '68px', textAlign: 'center',
                      transition: 'all 0.12s', boxShadow: shadow,
                      outline: 'none', textDecoration: lineThru,
                    }}
                  >
                    {slot.start}
                  </button>
                )
              })}
            </div>

            {/* Legend */}
            <div style={{ marginTop: '0.875rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              {[
                { bg: '#0052ff',                  border: 'none',                        label: 'Seleccionado' },
                { bg: 'rgba(5,20,36,0.55)',        border: 'rgba(183,196,255,0.15)',      label: 'Disponible'   },
                { bg: 'rgba(183,196,255,0.03)',    border: 'transparent',                 label: 'Ocupado'      },
              ].map(({ bg, border, label }) => (
                <span key={label} style={{
                  display: 'flex', alignItems: 'center', gap: '0.4rem',
                  fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
                  fontSize: '0.70rem', color: 'rgba(195,197,217,0.35)',
                }}>
                  <span style={{
                    width: '10px', height: '10px', borderRadius: '3px',
                    background: bg,
                    border: border !== 'none' ? `1.5px solid ${border}` : 'none',
                    flexShrink: 0,
                  }} />
                  {label}
                </span>
              ))}
            </div>
          </>
        )}
      </div>

      {/* ── 3. Datos del jugador ── */}
      <div style={GLASS}>
        <div style={SECTION_HDR}>
          <span style={SECTION_BADGE} aria-hidden="true">
            <User size={14} color="#fff" weight="fill" />
          </span>
          Datos del jugador
        </div>

        {/* Name + Phone */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '0.75rem', marginBottom: '0.75rem',
        }}>
          <div>
            <label htmlFor="nb-player-name" style={FIELD_LABEL}>Nombre *</label>
            <input
              id="nb-player-name"
              type="text"
              required
              minLength={2}
              placeholder="Carlos García"
              value={playerName}
              onChange={e => setPlayerName(e.target.value)}
              style={INPUT_BASE}
              onFocus={onFocusInput}
              onBlur={onBlurInput}
              autoComplete="name"
            />
          </div>
          <div>
            <label htmlFor="nb-player-phone" style={FIELD_LABEL}>Teléfono</label>
            <input
              id="nb-player-phone"
              type="tel"
              placeholder="351 000 0000"
              value={playerPhone}
              onChange={e => setPlayerPhone(e.target.value)}
              style={INPUT_BASE}
              onFocus={onFocusInput}
              onBlur={onBlurInput}
              autoComplete="tel"
            />
          </div>
        </div>

        {/* Notes */}
        <div style={{ marginBottom: '1.25rem' }}>
          <label htmlFor="nb-notes" style={FIELD_LABEL}>Notas</label>
          <textarea
            id="nb-notes"
            placeholder="Info adicional…"
            value={notes}
            onChange={e => setNotes(e.target.value)}
            style={{ ...INPUT_BASE, minHeight: '72px', resize: 'none', lineHeight: 1.5 }}
            onFocus={onFocusInput}
            onBlur={onBlurInput}
          />
        </div>

        {/* Summary strip — visible only when a slot is selected */}
        {selectedSlot && (
          <div style={{
            background: 'rgba(0,82,255,0.07)',
            border: '1px solid rgba(0,82,255,0.20)',
            borderRadius: '10px',
            padding: '0.875rem 1rem',
            marginBottom: '1.25rem',
            display: 'flex', flexWrap: 'wrap', gap: '0.5rem 1.5rem', alignItems: 'center',
          }}>
            <span style={{
              display: 'flex', alignItems: 'center', gap: '0.35rem',
              fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
              fontSize: '0.8rem',
            }}>
              <CalendarBlank size={14} color="#00dbe9" weight="fill" />
              <strong style={{ color: '#d4e4fa', fontWeight: 600 }}>{formatDateLabel(date)}</strong>
            </span>
            <span style={{
              display: 'flex', alignItems: 'center', gap: '0.35rem',
              fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
              fontSize: '0.8rem',
            }}>
              <Timer size={14} color="#00dbe9" weight="fill" />
              <strong style={{ color: '#d4e4fa', fontWeight: 600 }}>{selectedSlot} → {endTime}</strong>
              <span style={{ color: 'rgba(195,197,217,0.38)' }}>({durationMin} min)</span>
            </span>
            <span style={{
              display: 'flex', alignItems: 'center', gap: '0.35rem',
              fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
              fontSize: '0.8rem',
            }}>
              <Racquet size={14} color="#00dbe9" weight="fill" />
              <strong style={{ color: '#d4e4fa', fontWeight: 600 }}>{selectedCourt?.name}</strong>
            </span>
            <span style={{
              marginLeft: 'auto',
              fontFamily: 'var(--font-montserrat), sans-serif',
              fontWeight: 800, fontSize: '1.05rem', color: '#00dbe9',
            }}>
              ${totalPrice.toLocaleString('es-AR')}
            </span>
          </div>
        )}

        {/* CTA */}
        <button
          type="submit"
          disabled={!canSubmit}
          style={{
            width: '100%', padding: '0.875rem', borderRadius: '10px',
            background: canSubmit ? '#0052ff' : 'rgba(0,82,255,0.22)',
            color: canSubmit ? '#fff' : 'rgba(255,255,255,0.30)',
            fontFamily: 'var(--font-montserrat), sans-serif',
            fontWeight: 700, fontSize: '0.9375rem', letterSpacing: '0.03em',
            border: 'none',
            cursor: canSubmit ? 'pointer' : 'not-allowed',
            transition: 'background 0.15s, box-shadow 0.15s',
            boxShadow: canSubmit ? '0 0 20px rgba(0,82,255,0.28)' : 'none',
            outline: 'none',
          }}
          onMouseEnter={e => { if (canSubmit) e.currentTarget.style.background = 'rgba(0,82,255,0.85)' }}
          onMouseLeave={e => { if (canSubmit) e.currentTarget.style.background = '#0052ff' }}
          onFocus={e => {
            if (canSubmit) {
              e.currentTarget.style.outline = '2px solid #00dbe9'
              e.currentTarget.style.outlineOffset = '2px'
            }
          }}
          onBlur={e => { e.currentTarget.style.outline = 'none' }}
        >
          {submitting
            ? 'Guardando…'
            : selectedSlot
              ? `Confirmar reserva · $${totalPrice.toLocaleString('es-AR')}`
              : 'Elegí un horario para continuar'
          }
        </button>
      </div>

      <style>{`@keyframes nb-spin { to { transform: rotate(360deg); } }`}</style>
    </form>
  )
}
