'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

// ─── Types ───────────────────────────────────────────────────────────────────
interface Court { id: string; name: string }
interface BookingWithCourt {
  id: string; playerName: string; playerPhone: string | null
  startTime: string; endTime: string; durationMin: number
  amount: number; status: string; notes: string | null
  court: { name: string }
}
interface DayData { date: string; label: string; bookings: BookingWithCourt[] }
interface WeekData { weekStart: string; days: DayData[] }
interface Props { courts: Court[]; todayStr: string; clubSlug: string }

// ─── Constants ────────────────────────────────────────────────────────────────
const HOUR_PX = 72
const GRID_END_HOUR = 24
const COURT_COLORS = [
  { bg: 'linear-gradient(135deg, rgba(0,82,255,0.92), rgba(0,219,233,0.85))',   border: '#0052ff' },
  { bg: 'linear-gradient(135deg, rgba(0,219,233,0.92), rgba(0,82,255,0.85))',   border: '#00dbe9' },
  { bg: 'linear-gradient(135deg, rgba(183,196,255,0.92), rgba(0,82,255,0.85))', border: '#b7c4ff' },
  { bg: 'linear-gradient(135deg, rgba(0,82,255,0.85), rgba(183,196,255,0.92))', border: '#b7c4ff' },
]
const STATUS_BG: Record<string, string> = {
  cancelled: 'rgba(183,196,255,0.04)',
  no_show:   'repeating-linear-gradient(45deg, rgba(0,219,233,0.10), rgba(0,219,233,0.10) 10px, rgba(0,219,233,0.04) 10px, rgba(0,219,233,0.04) 20px)',
}
const SHORT_MONTHS = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic']
const DAY_LABELS   = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom']

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getMondayStr(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d, 12))
  const dow = dt.getUTCDay()
  dt.setUTCDate(dt.getUTCDate() + (dow === 0 ? -6 : 1 - dow))
  return dt.toISOString().slice(0, 10)
}

function shiftDate(dateStr: string, n: number): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d, 12))
  dt.setUTCDate(dt.getUTCDate() + n)
  return dt.toISOString().slice(0, 10)
}

function formatDayLabel(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dow = new Date(Date.UTC(y, m - 1, d, 12)).getUTCDay()
  return `${DAY_LABELS[dow === 0 ? 6 : dow - 1]} ${d} ${SHORT_MONTHS[m - 1]} ${y}`
}

function toART(isoStr: string): { hour: number; min: number } {
  const dt = new Date(isoStr)
  const totalMin = dt.getUTCHours() * 60 + dt.getUTCMinutes() - 180
  const adj = ((totalMin % 1440) + 1440) % 1440
  return { hour: Math.floor(adj / 60), min: adj % 60 }
}

function formatHM(isoStr: string): string {
  const { hour, min } = toART(isoStr)
  return `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`
}

function getARTNow(): { hour: number; min: number } {
  const now = new Date()
  const totalMin = now.getUTCHours() * 60 + now.getUTCMinutes() - 180
  const adj = ((totalMin % 1440) + 1440) % 1440
  return { hour: Math.floor(adj / 60), min: adj % 60 }
}

function getTopPx(isoStr: string, gStart: number): number {
  const { hour, min } = toART(isoStr)
  return (hour - gStart + min / 60) * HOUR_PX
}

function getHeightPx(durationMin: number): number {
  return Math.max((durationMin / 60) * HOUR_PX, 24)
}

function layoutBookings(bookings: BookingWithCourt[]) {
  if (!bookings.length) return []
  const sorted = [...bookings].sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  )
  const laneEnds: number[] = []
  const assigned: { booking: BookingWithCourt; lane: number }[] = []
  for (const b of sorted) {
    const startMs = new Date(b.startTime).getTime()
    const endMs   = new Date(b.endTime).getTime()
    let lane = laneEnds.findIndex(end => end <= startMs)
    if (lane === -1) lane = laneEnds.length
    laneEnds[lane] = endMs
    assigned.push({ booking: b, lane })
  }
  return assigned.map(({ booking, lane }) => {
    const startMs = new Date(booking.startTime).getTime()
    const endMs   = new Date(booking.endTime).getTime()
    const concurrent = assigned.filter(({ booking: b2 }) => {
      const s2 = new Date(b2.startTime).getTime()
      const e2 = new Date(b2.endTime).getTime()
      return s2 < endMs && e2 > startMs
    })
    const totalCols = concurrent.reduce((mx, { lane: l }) => Math.max(mx, l + 1), 1)
    return { booking, lane, totalCols }
  })
}

const MIN_LANE_PX = 42

// ─── DayCol ───────────────────────────────────────────────────────────────────
interface DayColProps {
  bookings: BookingWithCourt[]
  isToday: boolean
  gridHeight: number
  totalHours: number
  gridStart: number
  nowPx: number
  courtColorMap: Record<string, { bg: string; border: string }>
  onBookingClick: (id: string) => void
}

function DayCol({ bookings, isToday, gridHeight, totalHours, gridStart, nowPx, courtColorMap, onBookingClick }: DayColProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [colWidth, setColWidth] = useState(80)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setColWidth(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const maxLanes = Math.max(1, Math.floor(colWidth / MIN_LANE_PX))
  const laid = layoutBookings(bookings)

  return (
    <div ref={ref} style={{
      position: 'relative', height: `${gridHeight}px`,
      background: isToday ? 'rgba(0,82,255,0.03)' : 'transparent',
      borderLeft: '1px solid rgba(183,196,255,0.05)',
      overflow: 'hidden',
    }}>
      {Array.from({ length: totalHours }).map((_, i) => (
        <div key={`h${i}`} className="wc-hour-line" style={{ top: `${i * HOUR_PX}px` }} />
      ))}
      {Array.from({ length: totalHours }).map((_, i) => (
        <div key={`hf${i}`} className="wc-half-line" style={{ top: `${i * HOUR_PX + HOUR_PX / 2}px` }} />
      ))}

      {laid.map(({ booking: b, lane, totalCols }) => {
        if (lane >= maxLanes) return null
        const top = getTopPx(b.startTime, gridStart)
        const ht  = getHeightPx(b.durationMin)
        if (top + ht < 0 || top > gridHeight) return null
        const isCancelled = b.status === 'cancelled'
        const isNoShow    = b.status === 'no_show'
        const isActive    = !isCancelled && !isNoShow
        const cc          = courtColorMap[b.court.name] ?? COURT_COLORS[0]
        const isLive      = nowPx >= top && nowPx <= top + ht
        const visibleCols = Math.min(totalCols, maxLanes)
        const pct         = 100 / visibleCols
        const hiddenCount = (totalCols > maxLanes && lane === maxLanes - 1) ? totalCols - maxLanes : 0

        return (
          <button
            key={b.id}
            className="wc-booking"
            onClick={() => onBookingClick(b.id)}
            style={{
              top: `${top + 2}px`,
              height: `${ht - 4}px`,
              left: `calc(${lane * pct}% + 2px)`,
              width: `calc(${pct}% - 4px)`,
              right: 'auto',
              background: isActive ? cc.bg : isCancelled ? STATUS_BG.cancelled : STATUS_BG.no_show,
              borderColor: isActive ? 'transparent' : isNoShow ? 'rgba(0,219,233,0.35)' : 'rgba(183,196,255,0.10)',
              borderStyle: isNoShow ? 'dashed' : 'solid',
              opacity: isCancelled ? 0.35 : 1,
              zIndex: 5,
              boxShadow: isLive && isActive ? '0 0 12px rgba(0,219,233,0.40)' : 'none',
            }}
          >
            <div className="wc-booking-time">
              {isLive && isActive && <span className="wc-live-dot" />}
              {isLive && isActive && <span style={{ fontSize: '.55rem', fontWeight: 800, letterSpacing: '.06em', color: '#fff' }}>LIVE</span>}
              {!isLive && formatHM(b.startTime)}
            </div>
            <div className="wc-booking-name">{b.playerName}</div>
            {ht > 48 && <div className="wc-booking-court">{b.court.name}</div>}
            {hiddenCount > 0 && (
              <span style={{
                position: 'absolute', top: '3px', right: '3px',
                background: 'rgba(0,0,0,0.50)', color: '#fff',
                fontSize: '.5rem', fontWeight: 800,
                padding: '1px 4px', borderRadius: '4px', lineHeight: 1.5,
              }}>
                +{hiddenCount}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

// ─── CSS ─────────────────────────────────────────────────────────────────────
const wcCss = `
  @keyframes wc-fadein { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes wc-spin { to { transform: rotate(360deg); } }
  @keyframes wc-pulse-dot { 0%,100% { opacity: 1; } 50% { opacity: .3; } }

  .wc-root { animation: wc-fadein .35s ease both; }
  .wc-glass {
    background: rgba(5,20,36,0.40); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(183,196,255,0.10); border-radius: 1.25rem; overflow: hidden;
  }

  /* ── Header ── */
  .wc-header { display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 1.5rem; margin-bottom: 2rem; }
  .wc-title { font-family: var(--font-montserrat), sans-serif; font-weight: 800; font-size: clamp(1.625rem, 4vw, 2.625rem); color: #d4e4fa; letter-spacing: -.03em; line-height: 1.05; margin-bottom: .375rem; }
  .wc-date-range { display: flex; align-items: center; gap: .5rem; color: #00dbe9; font-family: var(--font-montserrat), sans-serif; font-weight: 600; font-size: clamp(1rem, 2vw, 1.375rem); letter-spacing: -.01em; }
  .wc-header-right { display: flex; flex-wrap: wrap; align-items: center; gap: 1rem; }

  /* ── Nueva reserva button ── */
  .wc-new-btn {
    display: inline-flex; align-items: center; gap: .5rem;
    padding: 10px 24px; border-radius: 14px;
    background: #0052ff; color: #fff; text-decoration: none;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-weight: 700; font-size: .9375rem;
    box-shadow: 0 0 20px rgba(0,82,255,0.30);
    transition: box-shadow .2s, transform .2s;
    white-space: nowrap;
  }
  .wc-new-btn:hover { box-shadow: 0 0 28px rgba(0,82,255,0.55); transform: translateY(-2px); }
  .wc-new-btn:active { transform: translateY(0); }

  /* ── Nav controls ── */
  .wc-controls { display: flex; align-items: center; gap: .5rem; margin-bottom: 1rem; flex-wrap: wrap; }
  .wc-nav-btn {
    background: rgba(18,33,49,0.80); border: 1px solid rgba(183,196,255,0.12);
    border-radius: 10px; padding: 6px 14px; cursor: pointer;
    font-weight: 700; color: rgba(195,197,217,0.80); font-size: 1rem;
    transition: background .2s, border-color .2s;
  }
  .wc-nav-btn:hover { background: rgba(39,54,71,0.80); border-color: rgba(183,196,255,0.25); color: #d4e4fa; }
  .wc-week-label {
    flex: 1; text-align: center; min-width: 180px;
    font-family: var(--font-montserrat), sans-serif; font-weight: 700; font-size: .95rem; color: #d4e4fa;
  }
  .wc-today-btn {
    background: rgba(0,219,233,0.10); border: 1px solid rgba(0,219,233,0.20);
    border-radius: 9999px; padding: 6px 16px; cursor: pointer;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-weight: 600; font-size: .75rem; color: #00dbe9; transition: background .2s;
  }
  .wc-today-btn:hover { background: rgba(0,219,233,0.18); }

  /* ── Calendar grid ── */
  .wc-grid-wrap { overflow: visible; }
  .wc-day-header-row {
    position: sticky; top: 0; z-index: 30;
    background: rgba(5,20,36,0.92); backdrop-filter: blur(12px);
    border-bottom: 1px solid rgba(183,196,255,0.08);
  }
  @media (max-width: 640px) {
    .wc-booking { left: 1px; right: 1px; padding: 3px 4px; }
    .wc-booking-time { font-size: .5rem; }
    .wc-booking-name { font-size: .625rem; }
  }

  /* ── Booking blocks ── */
  .wc-booking {
    position: absolute;
    border-radius: 10px; padding: 5px 7px; text-align: left;
    cursor: pointer; overflow: hidden; z-index: 5;
    transition: all .15s;
    border: 1.5px solid transparent;
  }
  .wc-booking:hover { filter: brightness(1.12) saturate(1.1); z-index: 6; }
  .wc-booking-time { font-family: var(--font-geist-sans), var(--font-inter), sans-serif; font-weight: 700; font-size: .625rem; color: rgba(255,255,255,0.75); line-height: 1; margin-bottom: 3px; display: flex; align-items: center; gap: 4px; }
  .wc-booking-name { font-family: var(--font-montserrat), sans-serif; font-weight: 700; font-size: .75rem; color: #fff; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 1.2; }
  .wc-booking-court { font-family: var(--font-inter), sans-serif; font-size: .6rem; color: rgba(255,255,255,0.60); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 1.2; margin-top: 2px; }
  .wc-live-dot { width: 5px; height: 5px; border-radius: 9999px; background: #ff4444; animation: wc-pulse-dot 1s ease-in-out infinite; flex-shrink: 0; }

  /* ── Grid lines ── */
  .wc-hour-line { position: absolute; left: 0; right: 0; border-top: 1px solid rgba(183,196,255,0.05); }
  .wc-half-line  { position: absolute; left: 0; right: 0; border-top: 1px dashed rgba(183,196,255,0.03); }

  /* ── Now indicator ── */
  .wc-now-overlay { position: absolute; left: 0; right: 0; z-index: 20; pointer-events: none; height: 0; }
  .wc-now-label { position: absolute; top: -9px; left: 2px; width: 40px; display: flex; justify-content: flex-end; }
  .wc-now-label-text { background: #00dbe9; color: #002022; font-family: var(--font-geist-sans), var(--font-inter), sans-serif; font-weight: 800; font-size: .5rem; padding: 2px 5px; border-radius: 4px; white-space: nowrap; }
  .wc-now-dot { position: absolute; left: 38px; top: -5px; width: 10px; height: 10px; border-radius: 9999px; background: #00dbe9; box-shadow: 0 0 8px rgba(0,219,233,0.6); }
  .wc-now-line { position: absolute; left: 44px; right: 0; top: -1px; height: 2px; background: #00dbe9; box-shadow: 0 0 8px rgba(0,219,233,0.4); }

  /* ── Court header (day view) ── */
  .wc-court-header { padding: 12px 8px; text-align: center; }
  .wc-court-name { font-family: var(--font-montserrat), sans-serif; font-weight: 700; font-size: .8125rem; color: #d4e4fa; }
  .wc-court-accent { height: 3px; border-radius: 2px; margin: 5px auto 0; width: 28px; }

  /* ── Legend ── */
  .wc-legend { display: flex; flex-wrap: wrap; gap: .5rem; align-items: center; margin-top: .875rem; }
  .wc-legend-label { font-family: var(--font-geist-sans), var(--font-inter), sans-serif; font-size: .625rem; font-weight: 700; text-transform: uppercase; letter-spacing: .10em; color: rgba(195,197,217,0.40); }
  .wc-legend-dot { width: 10px; height: 10px; border-radius: 3px; flex-shrink: 0; }
  .wc-legend-item { display: flex; align-items: center; gap: 5px; font-family: var(--font-inter), sans-serif; font-size: .75rem; color: rgba(195,197,217,0.55); }

  /* ── Spinner ── */
  .wc-spinner-wrap { display: flex; align-items: center; justify-content: center; min-height: 400px; }
  .wc-spinner { width: 36px; height: 36px; border: 3px solid rgba(183,196,255,0.10); border-top-color: #00dbe9; border-radius: 9999px; animation: wc-spin .7s linear infinite; }
`

// ─── Component ────────────────────────────────────────────────────────────────
export default function WeeklyCalendar({ courts, todayStr, clubSlug }: Props) {
  const [gridStart] = useState(() => Math.max(getARTNow().hour - 1, 8))
  const totalHours  = GRID_END_HOUR - gridStart
  const gridHeight  = totalHours * HOUR_PX

  const [selDay, setSelDay]   = useState<string>(todayStr)
  const [dayData, setDayData] = useState<DayData | null>(null)
  const [loading, setLoading] = useState(true)
  const [nowTime, setNowTime] = useState(() => getARTNow())

  const router = useRouter()

  const nowPx    = (nowTime.hour - gridStart + nowTime.min / 60) * HOUR_PX
  const nowLabel = `${String(nowTime.hour).padStart(2,'0')}:${String(nowTime.min).padStart(2,'0')}`
  const courtColorMap = Object.fromEntries(courts.map((c, i) => [c.name, COURT_COLORS[i % COURT_COLORS.length]]))

  const fetchDay = useCallback(async (day: string) => {
    setLoading(true)
    try {
      const r = await fetch(`/api/bookings/week?date=${getMondayStr(day)}`)
      if (r.ok) {
        const data: WeekData = await r.json()
        setDayData(data.days.find(d => d.date === day) ?? null)
      } else {
        setDayData(null)
      }
    } catch {
      setDayData(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchDay(selDay) }, [selDay, fetchDay])

  useEffect(() => {
    const id = setInterval(() => setNowTime(getARTNow()), 60_000)
    return () => clearInterval(id)
  }, [])

  const dayBookings = dayData?.bookings ?? []
  const dateLabel   = formatDayLabel(selDay)
  const isToday     = selDay === todayStr

  // ── Time grid ──────────────────────────────────────────────────────────────
  const renderGrid = (
    cols: { id: string; isToday: boolean; bookings: BookingWithCourt[] }[],
    showNow: boolean,
  ) => (
    <div style={{ position: 'relative' }}>
      <div style={{ display: 'grid', gridTemplateColumns: `44px repeat(${cols.length}, 1fr)` }}>
        {/* Time labels */}
        <div style={{ position: 'relative', height: `${gridHeight}px` }}>
          {Array.from({ length: totalHours }).map((_, i) => (
            <div key={i} style={{
              position: 'absolute', top: `${i * HOUR_PX - 8}px`, right: '8px',
              fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
              fontWeight: 700, fontSize: '.5625rem', color: 'rgba(195,197,217,0.40)',
              userSelect: 'none',
            }}>
              {String(gridStart + i).padStart(2, '0')}
            </div>
          ))}
        </div>

        {cols.map(col => (
          <DayCol
            key={col.id}
            bookings={col.bookings}
            isToday={col.isToday}
            gridHeight={gridHeight}
            totalHours={totalHours}
            gridStart={gridStart}
            nowPx={nowPx}
            courtColorMap={courtColorMap}
            onBookingClick={id => router.push(`/dashboard/bookings/${id}`)}
          />
        ))}
      </div>

      {/* Now indicator */}
      {showNow && nowPx >= 0 && nowPx <= gridHeight && (
        <div className="wc-now-overlay" style={{ top: `${nowPx}px` }}>
          <div className="wc-now-label">
            <span className="wc-now-label-text">{nowLabel}</span>
          </div>
          <div className="wc-now-dot" />
          <div className="wc-now-line" />
        </div>
      )}
    </div>
  )

  // ────────────────────────────────────────────────────────────────────────────
  return (
    <div className="wc-root">
      <style dangerouslySetInnerHTML={{ __html: wcCss }} />

      {/* ── HEADER ── */}
      <div className="wc-header">
        <div>
          <h2 className="wc-title">Agenda de Canchas</h2>
          <div className="wc-date-range">
            <svg width="20" height="20" viewBox="0 0 256 256" fill="none" aria-hidden="true">
              <path d="M208 32h-24v-8a8 8 0 0 0-16 0v8H88v-8a8 8 0 0 0-16 0v8H48a16 16 0 0 0-16 16v160a16 16 0 0 0 16 16h160a16 16 0 0 0 16-16V48a16 16 0 0 0-16-16Zm0 176H48V112h160Zm0-112H48V48h24v8a8 8 0 0 0 16 0v-8h80v8a8 8 0 0 0 16 0v-8h24Z" fill="currentColor"/>
            </svg>
            <span>{dateLabel}</span>
          </div>
        </div>

        <div className="wc-header-right">
          {clubSlug && (
            <Link
              href={`/${clubSlug}/book`}
              target="_blank"
              rel="noopener noreferrer"
              className="wc-new-btn"
              style={{ background: 'rgba(0,219,233,0.15)', boxShadow: '0 0 20px rgba(0,219,233,0.15)', color: '#00dbe9', border: '1px solid rgba(0,219,233,0.25)' }}
            >
              <svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                <path d="M224 104a8 8 0 0 1-16 0V59.32l-82.34 82.34a8 8 0 0 1-11.32-11.32L196.68 48H152a8 8 0 0 1 0-16h64a8 8 0 0 1 8 8Zm-40 24a8 8 0 0 0-8 8v72H48V80h72a8 8 0 0 0 0-16H48a16 16 0 0 0-16 16v128a16 16 0 0 0 16 16h128a16 16 0 0 0 16-16v-72a8 8 0 0 0-8-8Z"/>
              </svg>
              Mis horarios
            </Link>
          )}
          <Link href="/dashboard/bookings/new" className="wc-new-btn">
            <svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
              <path d="M224 128a8 8 0 0 1-8 8h-80v80a8 8 0 0 1-16 0v-80H40a8 8 0 0 1 0-16h80V40a8 8 0 0 1 16 0v80h80a8 8 0 0 1 8 8Z"/>
            </svg>
            Nueva reserva
          </Link>
        </div>
      </div>

      {/* ── NAV CONTROLS ── */}
      <div className="wc-controls">
        <button className="wc-nav-btn" onClick={() => setSelDay(d => shiftDate(d, -1))} aria-label="Día anterior">‹</button>
        <span className="wc-week-label">{dateLabel}</span>
        <button className="wc-nav-btn" onClick={() => setSelDay(d => shiftDate(d, 1))} aria-label="Día siguiente">›</button>
        <button className="wc-today-btn" onClick={() => setSelDay(todayStr)}>Hoy</button>
      </div>

      {/* ── DAY VIEW ── */}
      {loading ? <WcSpinner /> : (
        <div className="wc-glass">
          <div className="wc-grid-wrap">
            <div style={{ minWidth: 0, width: '100%' }}>
              {/* Court headers */}
              <div className="wc-day-header-row" style={{ display: 'grid', gridTemplateColumns: `44px repeat(${courts.length}, 1fr)` }}>
                <div />
                {courts.map((court, i) => {
                  const cc = COURT_COLORS[i % COURT_COLORS.length]
                  return (
                    <div key={court.id} className="wc-court-header">
                      <p className="wc-court-name">{court.name}</p>
                      <div className="wc-court-accent" style={{ background: cc.border }} />
                    </div>
                  )
                })}
              </div>

              {renderGrid(
                courts.map(c => ({
                  id: c.id,
                  isToday,
                  bookings: dayBookings.filter(b => b.court.name === c.name),
                })),
                isToday,
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── COURT LEGEND ── */}
      {courts.length > 1 && (
        <div className="wc-legend" aria-label="Leyenda de canchas">
          <span className="wc-legend-label">Canchas:</span>
          {courts.map((c, i) => (
            <span key={c.id} className="wc-legend-item">
              <span className="wc-legend-dot" style={{ background: COURT_COLORS[i % COURT_COLORS.length].border }} aria-hidden="true" />
              {c.name}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

function WcSpinner() {
  return (
    <div className="wc-spinner-wrap">
      <div className="wc-spinner" role="status" aria-label="Cargando..." />
    </div>
  )
}
