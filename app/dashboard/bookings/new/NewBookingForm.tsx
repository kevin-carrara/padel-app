'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import type { TimeSlot } from '@/types'
import {
  CourtBasketball, CalendarDots, User, CalendarBlank, Timer, Racquet, Clock,
} from '@phosphor-icons/react'

// ── Types ─────────────────────────────────────────────────────────────────────
type CourtOption = { id: string; name: string; surface: string; isIndoor: boolean; slotPrice: number }

const SURFACE_LABEL: Record<string, string> = {
  cristal: 'Cristal', moqueta: 'Moqueta', cemento: 'Cemento',
}
type ViewMode = 'day' | 'week'

// ── Helpers ───────────────────────────────────────────────────────────────────
function artToday(offset = 0): string {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(d)
}

function shiftDate(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  dt.setUTCDate(dt.getUTCDate() + days)
  return dt.toISOString().slice(0, 10)
}

function formatDayLabel(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('es-AR', {
    weekday: 'long', day: 'numeric', month: 'long',
  })
}

function shortDayName(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  const names = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb']
  return names[new Date(y, m - 1, d).getDay()]
}

function dayOfMonth(dateStr: string): string {
  return String(Number(dateStr.slice(8)))
}

function fmtARS(n: number): string {
  return `$${n.toLocaleString('es-AR')}`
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
  display: 'flex', alignItems: 'center', gap: '0.625rem',
  fontFamily: 'var(--font-montserrat), sans-serif',
  fontWeight: 700, fontSize: '0.8125rem',
  letterSpacing: '0.08em', textTransform: 'uppercase',
  color: '#c3c5d9', marginBottom: '1.25rem',
}
const SECTION_BADGE: React.CSSProperties = {
  width: '28px', height: '28px',
  background: 'linear-gradient(135deg, #0052ff 0%, #0041cc 100%)',
  borderRadius: '8px', display: 'flex', alignItems: 'center',
  justifyContent: 'center', flexShrink: 0,
  boxShadow: '0 0 12px rgba(0,82,255,0.28)',
}
const INPUT_BASE: React.CSSProperties = {
  width: '100%', padding: '0.65rem 0.875rem', borderRadius: '8px',
  border: '1px solid rgba(183,196,255,0.15)',
  background: 'rgba(5,20,36,0.60)', fontSize: '0.875rem',
  fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
  color: '#d4e4fa', outline: 'none', boxSizing: 'border-box' as const,
  transition: 'border-color 0.15s, box-shadow 0.15s',
  colorScheme: 'dark' as const,
}
const FIELD_LABEL: React.CSSProperties = {
  display: 'block',
  fontFamily: 'var(--font-montserrat), sans-serif',
  fontWeight: 700, fontSize: '0.65rem',
  letterSpacing: '0.12em', textTransform: 'uppercase',
  color: 'rgba(195,197,217,0.55)', marginBottom: '0.5rem',
}

function onFocusInput(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
  e.currentTarget.style.borderColor = 'rgba(0,219,233,0.45)'
  e.currentTarget.style.boxShadow   = '0 0 0 3px rgba(0,219,233,0.09)'
}
function onBlurInput(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
  e.currentTarget.style.borderColor = 'rgba(183,196,255,0.15)'
  e.currentTarget.style.boxShadow   = 'none'
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function NewBookingForm({ courts }: { courts: CourtOption[] }) {
  const router = useRouter()
  const today  = artToday()

  // ── state ─────────────────────────────────────────────────────────────────
  const [courtId,      setCourtId]      = useState(courts[0]?.id ?? '')
  const [date,         setDate]         = useState(today)
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null)
  const [playerName,   setPlayerName]   = useState('')
  const [playerPhone,  setPlayerPhone]  = useState('')
  const [notes,        setNotes]        = useState('')
  const [slots,        setSlots]        = useState<TimeSlot[]>([])
  const [slotDuration, setSlotDuration] = useState(60)
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [submitting,   setSubmitting]   = useState(false)
  const [viewMode,     setViewMode]     = useState<ViewMode>('day')
  const [weekData,     setWeekData]     = useState<Record<string, TimeSlot[]>>({})
  const [weekLoading,  setWeekLoading]  = useState(false)

  const selectedCourt = courts.find(c => c.id === courtId)

  // ── load day slots ─────────────────────────────────────────────────────────
  const loadDay = useCallback(async (cId: string, d: string) => {
    setSlotsLoading(true)
    setSelectedSlot(null)
    try {
      const res  = await fetch(`/api/courts/${cId}/availability?date=${d}`)
      const data = await res.json()
      setSlots(data.slots ?? [])
      if (data.slotDuration) setSlotDuration(data.slotDuration)
    } catch {
      setSlots([])
    } finally {
      setSlotsLoading(false)
    }
  }, [])

  // ── load week slots (today + 6 days) ──────────────────────────────────────
  // Sequential fetches: DB has connection_limit=1, parallel requests exhaust the pool
  const loadWeek = useCallback(async (cId: string) => {
    setWeekLoading(true)
    setSelectedSlot(null)
    const dates = Array.from({ length: 7 }, (_, i) => shiftDate(today, i))
    const wd: Record<string, TimeSlot[]> = {}
    let detectedDur: number | undefined

    for (const d of dates) {
      try {
        const res  = await fetch(`/api/courts/${cId}/availability?date=${d}`)
        if (res.ok) {
          const data = await res.json()
          wd[d] = data.slots ?? []
          if (!detectedDur && data.slotDuration) detectedDur = data.slotDuration
        } else {
          wd[d] = []
        }
      } catch {
        wd[d] = []
      }
    }

    setWeekData({ ...wd })
    if (detectedDur) setSlotDuration(detectedDur)
    setWeekLoading(false)
  }, [today])

  useEffect(() => {
    if (viewMode === 'day') loadDay(courtId, date)
  }, [courtId, date, viewMode, loadDay])

  useEffect(() => {
    if (viewMode === 'week') loadWeek(courtId)
  }, [courtId, viewMode, loadWeek])

  // ── derived ────────────────────────────────────────────────────────────────
  const selectedSlotPrice = selectedSlot
    ? (viewMode === 'week'
        ? (weekData[date]?.find(s => s.start === selectedSlot)?.price ?? 0)
        : (slots.find(s => s.start === selectedSlot)?.price ?? 0))
    : 0

  const canSubmit = !submitting && !!selectedSlot && !!playerName.trim()

  // ── submit ────────────────────────────────────────────────────────────────
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!courtId || !selectedSlot || !playerName.trim()) return
    setSubmitting(true)

    // Use ART offset + ms arithmetic to avoid midnight-crossing invalid dates
    const start = new Date(`${date}T${selectedSlot}:00-03:00`)
    const end   = new Date(start.getTime() + slotDuration * 60 * 1000)

    const res = await fetch('/api/bookings', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        courtId,
        startTime:   start.toISOString(),
        endTime:     end.toISOString(),
        playerName:  playerName.trim(),
        playerPhone: playerPhone.trim() || undefined,
        notes:       notes.trim() || undefined,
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

  // ── slot chip helpers ──────────────────────────────────────────────────────
  function slotChip(slot: TimeSlot, dateStr: string) {
    const isSelected = selectedSlot === slot.start && date === dateStr
    let bg = 'rgba(5,20,36,0.55)', borderClr = 'rgba(183,196,255,0.15)'
    let textClr = '#c3c5d9', cursor = 'pointer', shadow = 'none'

    if (!slot.available) {
      bg = 'rgba(183,196,255,0.03)'; borderClr = 'transparent'
      textClr = 'rgba(195,197,217,0.18)'; cursor = 'default'
    } else if (isSelected) {
      bg = '#0052ff'; borderClr = '#0052ff'; textClr = '#fff'
      shadow = '0 0 14px rgba(0,82,255,0.40)'
    }

    return {
      style: {
        padding: '0.45rem 0.7rem', borderRadius: '7px',
        border: `1.5px solid ${borderClr}`,
        background: bg, color: textClr,
        fontFamily: 'var(--font-montserrat), sans-serif',
        fontWeight: 600, fontSize: '0.775rem',
        cursor, minWidth: '68px', textAlign: 'center' as const,
        transition: 'all 0.12s', boxShadow: shadow, outline: 'none',
      },
      disabled: !slot.available,
      onClick: () => {
        if (!slot.available) return
        setDate(dateStr)
        setSelectedSlot(isSelected ? null : slot.start)
      },
    }
  }

  // ── render ────────────────────────────────────────────────────────────────
  const weekDates = Array.from({ length: 7 }, (_, i) => shiftDate(today, i))

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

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
                key={c.id} type="button"
                onClick={() => setCourtId(c.id)}
                aria-pressed={active}
                style={{
                  padding: '0.875rem 1rem', borderRadius: '10px',
                  border: active ? '1.5px solid rgba(0,219,233,0.55)' : '1px solid rgba(183,196,255,0.10)',
                  background: active ? 'rgba(0,219,233,0.07)' : 'rgba(5,20,36,0.45)',
                  cursor: 'pointer', textAlign: 'left',
                  transition: 'border-color 0.15s, background 0.15s, box-shadow 0.15s',
                  boxShadow: active ? '0 0 16px rgba(0,219,233,0.12)' : 'none', outline: 'none',
                }}
              >
                <p style={{
                  fontFamily: 'var(--font-montserrat), sans-serif',
                  fontWeight: 700, fontSize: '0.875rem',
                  color: active ? '#00dbe9' : '#d4e4fa', marginBottom: '0.25rem',
                }}>
                  {c.name}
                </p>
                <p style={{
                  fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
                  fontSize: '0.6875rem',
                  color: active ? 'rgba(0,219,233,0.55)' : 'rgba(195,197,217,0.32)',
                  marginBottom: '0.2rem',
                }}>
                  {SURFACE_LABEL[c.surface] ?? c.surface} · {c.isIndoor ? 'Indoor' : 'Outdoor'}
                </p>
                <p style={{
                  fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
                  fontSize: '0.75rem',
                  color: active ? 'rgba(0,219,233,0.65)' : 'rgba(195,197,217,0.40)',
                }}>
                  {fmtARS(c.slotPrice)}/turno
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

        {/* ── Controls row ── */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem', alignItems: 'flex-end' }}>

          {/* Date input — only in day mode */}
          {viewMode === 'day' && (
            <div style={{ flex: '1 1 160px' }}>
              <label htmlFor="nb-date" style={FIELD_LABEL}>Fecha</label>
              <input
                id="nb-date" type="date" value={date}
                min={today}
                onChange={e => setDate(e.target.value)}
                style={INPUT_BASE} onFocus={onFocusInput} onBlur={onBlurInput}
              />
            </div>
          )}

          {/* Quick chip row */}
          <div style={{ display: 'flex', gap: '0.4rem', paddingBottom: '2px', flexWrap: 'wrap' }}>
            {viewMode === 'day' && [
              { label: 'Hoy',    val: today },
              { label: 'Mañana', val: artToday(1) },
            ].map(({ label, val }) => {
              const active = date === val
              return (
                <button
                  key={label} type="button"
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
                    boxShadow: active ? '0 0 10px rgba(0,82,255,0.28)' : 'none', outline: 'none',
                  }}
                >
                  {label}
                </button>
              )
            })}

            {/* Semanal toggle */}
            <button
              type="button"
              onClick={() => {
                setViewMode(v => v === 'week' ? 'day' : 'week')
                setSelectedSlot(null)
              }}
              aria-pressed={viewMode === 'week'}
              style={{
                padding: '0.45rem 0.875rem', borderRadius: '99px',
                border: viewMode === 'week' ? '1.5px solid #00dbe9' : '1px solid rgba(183,196,255,0.15)',
                background: viewMode === 'week' ? 'rgba(0,219,233,0.12)' : 'rgba(5,20,36,0.40)',
                color: viewMode === 'week' ? '#00dbe9' : 'rgba(195,197,217,0.55)',
                fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
                fontSize: '0.8rem', fontWeight: 600,
                cursor: 'pointer', whiteSpace: 'nowrap',
                transition: 'all 0.15s',
                boxShadow: viewMode === 'week' ? '0 0 10px rgba(0,219,233,0.18)' : 'none', outline: 'none',
              }}
            >
              Semanal
            </button>
          </div>
        </div>

        {/* ── DAY VIEW ── */}
        {viewMode === 'day' && (
          slotsLoading ? (
            <div style={{ padding: '2.5rem 0', textAlign: 'center' }}>
              <div style={{
                display: 'inline-block', width: '28px', height: '28px',
                border: '3px solid rgba(183,196,255,0.09)', borderTopColor: '#00dbe9',
                borderRadius: '50%', animation: 'nb-spin 0.7s linear infinite',
              }} />
              <p style={{
                fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
                fontSize: '0.8rem', color: 'rgba(195,197,217,0.35)', marginTop: '0.75rem',
              }}>Cargando disponibilidad…</p>
            </div>
          ) : slots.length === 0 ? (
            <div style={{
              padding: '2rem 1.5rem', background: 'rgba(5,20,36,0.40)',
              border: '1px solid rgba(183,196,255,0.07)', borderRadius: '10px', textAlign: 'center',
            }}>
              <Clock size={28} color="rgba(195,197,217,0.20)" weight="light"
                style={{ display: 'block', margin: '0 auto 0.75rem' }} />
              <p style={{
                fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
                fontSize: '0.875rem', color: 'rgba(195,197,217,0.40)', marginBottom: '0.25rem',
              }}>
                Sin horarios disponibles para{' '}
                <strong style={{ color: 'rgba(195,197,217,0.60)' }}>{formatDayLabel(date)}</strong>.
              </p>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {slots.map(slot => {
                  const chip = slotChip(slot, date)
                  return (
                    <button
                      key={slot.start} type="button"
                      disabled={chip.disabled}
                      onClick={chip.onClick}
                      aria-pressed={selectedSlot === slot.start && date === date}
                      style={chip.style}
                    >
                      {slot.start}
                    </button>
                  )
                })}
              </div>
              <div style={{ marginTop: '0.875rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                {[
                  { bg: '#0052ff',               border: 'none',                   label: 'Seleccionado' },
                  { bg: 'rgba(5,20,36,0.55)',     border: 'rgba(183,196,255,0.15)', label: 'Disponible'   },
                  { bg: 'rgba(183,196,255,0.03)', border: 'transparent',            label: 'Ocupado'      },
                ].map(({ bg, border, label }) => (
                  <span key={label} style={{
                    display: 'flex', alignItems: 'center', gap: '0.4rem',
                    fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
                    fontSize: '0.70rem', color: 'rgba(195,197,217,0.35)',
                  }}>
                    <span style={{
                      width: '10px', height: '10px', borderRadius: '3px', background: bg,
                      border: border !== 'none' ? `1.5px solid ${border}` : 'none', flexShrink: 0,
                    }} />
                    {label}
                  </span>
                ))}
              </div>
            </>
          )
        )}

        {/* ── WEEK VIEW ── */}
        {viewMode === 'week' && (
          weekLoading ? (
            <div style={{ padding: '2.5rem 0', textAlign: 'center' }}>
              <div style={{
                display: 'inline-block', width: '28px', height: '28px',
                border: '3px solid rgba(183,196,255,0.09)', borderTopColor: '#00dbe9',
                borderRadius: '50%', animation: 'nb-spin 0.7s linear infinite',
              }} />
              <p style={{
                fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
                fontSize: '0.8rem', color: 'rgba(195,197,217,0.35)', marginTop: '0.75rem',
              }}>Cargando semana…</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto', marginBottom: '0.25rem' }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: `repeat(7, minmax(108px, 1fr))`,
                gap: '0.5rem',
                minWidth: '756px',
              }}>
                {weekDates.map(d => {
                  const daySlots  = weekData[d] ?? []
                  const available = daySlots.filter(s => s.available)
                  const isToday   = d === today
                  const isSelDay  = d === date

                  return (
                    <div key={d} style={{
                      background: isSelDay ? 'rgba(0,82,255,0.05)' : 'rgba(5,20,36,0.45)',
                      border: isSelDay
                        ? '1px solid rgba(0,82,255,0.30)'
                        : '1px solid rgba(183,196,255,0.07)',
                      borderRadius: '10px',
                      overflow: 'hidden',
                    }}>
                      {/* Day header */}
                      <div style={{
                        padding: '0.5rem 0.625rem',
                        borderBottom: '1px solid rgba(183,196,255,0.06)',
                        background: isToday ? 'rgba(0,82,255,0.10)' : 'transparent',
                        textAlign: 'center',
                      }}>
                        <p style={{
                          fontFamily: 'var(--font-montserrat), sans-serif',
                          fontWeight: 700, fontSize: '0.625rem',
                          letterSpacing: '0.10em', textTransform: 'uppercase',
                          color: isToday ? '#00dbe9' : 'rgba(195,197,217,0.45)',
                          margin: 0,
                        }}>
                          {shortDayName(d)}
                        </p>
                        <p style={{
                          fontFamily: 'var(--font-montserrat), sans-serif',
                          fontWeight: 800, fontSize: '1.125rem',
                          color: isToday ? '#00dbe9' : '#d4e4fa',
                          margin: 0, lineHeight: 1.1,
                        }}>
                          {dayOfMonth(d)}
                        </p>
                        {isToday && (
                          <p style={{
                            fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
                            fontSize: '0.5rem', fontWeight: 700, letterSpacing: '0.10em',
                            textTransform: 'uppercase', color: '#00dbe9', margin: 0,
                          }}>HOY</p>
                        )}
                      </div>

                      {/* Slots */}
                      <div style={{ padding: '0.5rem 0.375rem', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                        {available.length === 0 ? (
                          <p style={{
                            fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
                            fontSize: '0.625rem', color: 'rgba(195,197,217,0.22)',
                            textAlign: 'center', padding: '0.5rem 0', margin: 0,
                          }}>
                            Sin turnos
                          </p>
                        ) : (
                          available.map(slot => {
                            const chip    = slotChip(slot, d)
                            const selThis = selectedSlot === slot.start && date === d
                            return (
                              <button
                                key={slot.start} type="button"
                                onClick={chip.onClick}
                                aria-pressed={selThis}
                                style={{
                                  ...chip.style,
                                  width: '100%', minWidth: 'unset',
                                  fontSize: '0.725rem', padding: '0.35rem 0.4rem',
                                }}
                              >
                                {slot.start}
                              </button>
                            )
                          })
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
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

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '0.75rem', marginBottom: '0.75rem',
        }}>
          <div>
            <label htmlFor="nb-player-name" style={FIELD_LABEL}>Nombre *</label>
            <input
              id="nb-player-name" type="text" required minLength={2}
              placeholder="Carlos García" value={playerName}
              onChange={e => setPlayerName(e.target.value)}
              style={INPUT_BASE} onFocus={onFocusInput} onBlur={onBlurInput}
              autoComplete="name"
            />
          </div>
          <div>
            <label htmlFor="nb-player-phone" style={FIELD_LABEL}>Teléfono</label>
            <input
              id="nb-player-phone" type="tel" placeholder="351 000 0000"
              value={playerPhone} onChange={e => setPlayerPhone(e.target.value)}
              style={INPUT_BASE} onFocus={onFocusInput} onBlur={onBlurInput}
              autoComplete="tel"
            />
          </div>
        </div>

        <div style={{ marginBottom: '1.25rem' }}>
          <label htmlFor="nb-notes" style={FIELD_LABEL}>Notas</label>
          <textarea
            id="nb-notes" placeholder="Info adicional…"
            value={notes} onChange={e => setNotes(e.target.value)}
            style={{ ...INPUT_BASE, minHeight: '72px', resize: 'none', lineHeight: 1.5 }}
            onFocus={onFocusInput} onBlur={onBlurInput}
          />
        </div>

        {/* Summary strip */}
        {selectedSlot && (
          <div style={{
            background: 'rgba(0,82,255,0.07)',
            border: '1px solid rgba(0,82,255,0.20)',
            borderRadius: '10px', padding: '0.875rem 1rem', marginBottom: '1.25rem',
            display: 'flex', flexWrap: 'wrap', gap: '0.5rem 1.5rem', alignItems: 'center',
          }}>
            <span style={{
              display: 'flex', alignItems: 'center', gap: '0.35rem',
              fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif', fontSize: '0.8rem',
            }}>
              <CalendarBlank size={14} color="#00dbe9" weight="fill" />
              <strong style={{ color: '#d4e4fa', fontWeight: 600 }}>{formatDayLabel(date)}</strong>
            </span>
            <span style={{
              display: 'flex', alignItems: 'center', gap: '0.35rem',
              fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif', fontSize: '0.8rem',
            }}>
              <Timer size={14} color="#00dbe9" weight="fill" />
              <strong style={{ color: '#d4e4fa', fontWeight: 600 }}>
                {selectedSlot} · {slotDuration} min
              </strong>
            </span>
            <span style={{
              display: 'flex', alignItems: 'center', gap: '0.35rem',
              fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif', fontSize: '0.8rem',
            }}>
              <Racquet size={14} color="#00dbe9" weight="fill" />
              <strong style={{ color: '#d4e4fa', fontWeight: 600 }}>{selectedCourt?.name}</strong>
            </span>
            <span style={{
              marginLeft: 'auto',
              fontFamily: 'var(--font-montserrat), sans-serif',
              fontWeight: 800, fontSize: '1.05rem', color: '#00dbe9',
            }}>
              {fmtARS(selectedSlotPrice)}
            </span>
          </div>
        )}

        {/* CTA */}
        <button
          type="submit" disabled={!canSubmit}
          style={{
            width: '100%', padding: '0.875rem', borderRadius: '10px',
            background: canSubmit ? '#0052ff' : 'rgba(0,82,255,0.22)',
            color: canSubmit ? '#fff' : 'rgba(255,255,255,0.30)',
            fontFamily: 'var(--font-montserrat), sans-serif',
            fontWeight: 700, fontSize: '0.9375rem', letterSpacing: '0.03em',
            border: 'none', cursor: canSubmit ? 'pointer' : 'not-allowed',
            transition: 'background 0.15s, box-shadow 0.15s',
            boxShadow: canSubmit ? '0 0 20px rgba(0,82,255,0.28)' : 'none', outline: 'none',
          }}
        >
          {submitting
            ? 'Guardando…'
            : selectedSlot
              ? `Confirmar reserva · ${fmtARS(selectedSlotPrice)}`
              : 'Elegí un horario para continuar'
          }
        </button>
      </div>

      <style>{`@keyframes nb-spin { to { transform: rotate(360deg); } }`}</style>
    </form>
  )
}
