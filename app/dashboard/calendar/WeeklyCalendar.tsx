'use client'

import { useEffect, useRef, useState, useCallback, useMemo } from 'react'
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
interface MonthBookingSummary { id: string; playerName: string; startTime: string; status: string; courtName: string }
interface MonthData { year: number; month: number; byDate: Record<string, { count: number; bookings: MonthBookingSummary[] }> }
interface Props { courts: Court[]; todayStr: string; clubSlug: string }
type ViewMode = 'week' | 'day' | 'month'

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
const STATUS_LABELS: Record<string, string> = {
  confirmed: 'Confirmada', completed: 'Completada', cancelled: 'Cancelada', no_show: 'No show',
}
const MONTH_NAMES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']
const SHORT_MONTHS = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic']
const DAY_LABELS = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom']

// ─── Helpers (all UTC-safe for ART UTC-3) ────────────────────────────────────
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

function formatWeekLabel(days: DayData[]): string {
  if (!days.length) return ''
  const [, m0, d0] = days[0].date.split('-').map(Number)
  const [y1, m1, d1] = days[6].date.split('-').map(Number)
  return m0 === m1
    ? `${d0} - ${d1} ${SHORT_MONTHS[m1 - 1]} ${y1}`
    : `${d0} ${SHORT_MONTHS[m0 - 1]} - ${d1} ${SHORT_MONTHS[m1 - 1]} ${y1}`
}

function weekLabelFromMonday(mon: string): string {
  const sun = shiftDate(mon, 6)
  const [, m0, d0] = mon.split('-').map(Number)
  const [y1, m1, d1] = sun.split('-').map(Number)
  return m0 === m1
    ? `${d0} - ${d1} ${SHORT_MONTHS[m1 - 1]} ${y1}`
    : `${d0} ${SHORT_MONTHS[m0 - 1]} - ${d1} ${SHORT_MONTHS[m1 - 1]} ${y1}`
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

function getMonthCells(year: number, month: number) {
  const first = new Date(Date.UTC(year, month - 1, 1))
  const startDow = first.getUTCDay()
  const offset = startDow === 0 ? 6 : startDow - 1
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const daysInPrev = new Date(Date.UTC(year, month - 1, 0)).getUTCDate()
  const cells: { date: string; dayNum: number; isCurrentMonth: boolean }[] = []
  for (let i = 0; i < offset; i++) {
    const dd = daysInPrev - offset + 1 + i
    const pm = month === 1 ? 12 : month - 1; const py = month === 1 ? year - 1 : year
    cells.push({ date: `${py}-${String(pm).padStart(2,'0')}-${String(dd).padStart(2,'0')}`, dayNum: dd, isCurrentMonth: false })
  }
  for (let dd = 1; dd <= daysInMonth; dd++) {
    cells.push({ date: `${year}-${String(month).padStart(2,'0')}-${String(dd).padStart(2,'0')}`, dayNum: dd, isCurrentMonth: true })
  }
  const nm = month === 12 ? 1 : month + 1; const ny = month === 12 ? year + 1 : year
  let nd = 1
  while (cells.length < 42) {
    cells.push({ date: `${ny}-${String(nm).padStart(2,'0')}-${String(nd).padStart(2,'0')}`, dayNum: nd, isCurrentMonth: false })
    nd++
  }
  return cells
}

// ─── CSS ─────────────────────────────────────────────────────────────────────
const wcCss = `
  @keyframes wc-fadein { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes wc-spin { to { transform: rotate(360deg); } }
  @keyframes wc-pulse-dot { 0%,100% { opacity: 1; } 50% { opacity: .3; } }

  /* ── Layout ── */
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

  /* ── View switcher ── */
  .wc-view-group { background: rgba(18,33,49,0.80); padding: 4px; border-radius: 14px; display: flex; border: 1px solid rgba(183,196,255,0.08); }
  .wc-view-btn {
    padding: 8px 18px; border-radius: 10px; font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-weight: 700; font-size: .875rem; cursor: pointer; border: none; transition: all .2s;
    color: rgba(195,197,217,0.60); background: transparent;
  }
  .wc-view-btn-active {
    background: #b7c4ff; color: #002682;
    box-shadow: 0 0 15px rgba(183,196,255,0.35);
  }
  .wc-view-btn:hover:not(.wc-view-btn-active) { color: #d4e4fa; }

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
  .wc-grid-wrap { overflow-x: auto; overflow-y: auto; max-height: 66vh; }
  .wc-day-header-row {
    position: sticky; top: 0; z-index: 30;
    background: rgba(5,20,36,0.92); backdrop-filter: blur(12px);
    border-bottom: 1px solid rgba(183,196,255,0.08);
  }
  .wc-day-header-cell {
    padding: 10px 4px; text-align: center;
    background: transparent; border: none; cursor: pointer; width: 100%;
    transition: background .15s;
  }
  .wc-day-header-cell:hover { background: rgba(183,196,255,0.05); }
  .wc-day-label { font-family: var(--font-geist-sans), var(--font-inter), sans-serif; font-weight: 700; font-size: .625rem; letter-spacing: .10em; text-transform: uppercase; }
  .wc-day-num { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 9999px; font-family: var(--font-montserrat), sans-serif; font-weight: 800; font-size: 1.1rem; }
  @media (max-width: 640px) {
    .wc-day-label { font-size: .5rem; letter-spacing: .04em; }
    .wc-day-num { width: 24px; height: 24px; font-size: .85rem; }
    .wc-day-header-cell { padding: 8px 2px; }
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

  /* ── Month view ── */
  .wc-month-cell { min-height: 88px; padding: 5px; border-right: 1px solid rgba(183,196,255,0.05); border-bottom: 1px solid rgba(183,196,255,0.05); cursor: pointer; transition: background .15s; }
  .wc-month-cell:hover { background: rgba(183,196,255,0.03); }
  .wc-month-day-num { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; font-family: var(--font-montserrat), sans-serif; font-weight: 700; font-size: .8125rem; border-radius: 9999px; }
  .wc-month-booking { margin-top: 2px; padding: 2px 5px; border-radius: 4px; font-family: var(--font-inter), sans-serif; font-size: .5625rem; color: #fff; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

  /* ── Legend ── */
  .wc-legend { display: flex; flex-wrap: wrap; gap: .5rem; align-items: center; margin-top: .875rem; }
  .wc-legend-label { font-family: var(--font-geist-sans), var(--font-inter), sans-serif; font-size: .625rem; font-weight: 700; text-transform: uppercase; letter-spacing: .10em; color: rgba(195,197,217,0.40); }
  .wc-legend-dot { width: 10px; height: 10px; border-radius: 3px; flex-shrink: 0; }
  .wc-legend-item { display: flex; align-items: center; gap: 5px; font-family: var(--font-inter), sans-serif; font-size: .75rem; color: rgba(195,197,217,0.55); }

  /* ── Court header (day view) ── */
  .wc-court-header { padding: 12px 8px; text-align: center; }
  .wc-court-name { font-family: var(--font-montserrat), sans-serif; font-weight: 700; font-size: .8125rem; color: #d4e4fa; }
  .wc-court-accent { height: 3px; border-radius: 2px; margin: 5px auto 0; width: 28px; }

  /* ── Detail panel ── */
  .wc-panel-overlay { position: fixed; inset: 0; background: rgba(5,20,36,0.50); z-index: 40; backdrop-filter: blur(4px); }
  .wc-panel {
    position: fixed; top: 0; right: 0; bottom: 0; width: 360px; max-width: 100vw;
    background: rgba(5,20,36,0.95); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
    border-left: 1px solid rgba(183,196,255,0.10);
    z-index: 50; display: flex; flex-direction: column; overflow-y: auto;
    box-shadow: -8px 0 32px rgba(0,0,0,0.40);
  }
  .wc-panel-head { padding: 1.25rem 1.5rem; border-bottom: 1px solid rgba(183,196,255,0.08); display: flex; align-items: center; justify-content: space-between; }
  .wc-panel-close { background: rgba(183,196,255,0.10); border: 1px solid rgba(183,196,255,0.15); border-radius: 8px; color: #c3c5d9; font-weight: 700; cursor: pointer; padding: 5px 11px; transition: background .2s; }
  .wc-panel-close:hover { background: rgba(183,196,255,0.20); }
  .wc-panel-body { padding: 1.5rem; flex: 1; display: flex; flex-direction: column; gap: 1rem; }
  .wc-panel-field-label { font-family: var(--font-geist-sans), var(--font-inter), sans-serif; font-size: .5625rem; font-weight: 700; text-transform: uppercase; letter-spacing: .12em; color: rgba(195,197,217,0.40); margin-bottom: 3px; }
  .wc-panel-field-value { font-family: var(--font-inter), sans-serif; font-size: .9rem; color: #d4e4fa; }
  .wc-panel-actions { margin-top: auto; padding-top: 1rem; border-top: 1px solid rgba(183,196,255,0.08); display: flex; flex-direction: column; gap: .5rem; }

  /* ── Stats section ── */
  .wc-stats-grid { display: grid; grid-template-columns: 1fr; gap: 1rem; margin-top: 2rem; }
  @media (min-width: 640px) { .wc-stats-grid { grid-template-columns: repeat(2, 1fr); } }
  @media (min-width: 1024px) { .wc-stats-grid { grid-template-columns: repeat(4, 1fr); } }
  .wc-stat-card {
    background: rgba(18,33,49,0.40); backdrop-filter: blur(16px);
    border: 1px solid rgba(183,196,255,0.10); border-radius: 1.25rem; padding: 1.5rem;
    position: relative; overflow: hidden;
  }
  .wc-stat-sublabel { font-family: var(--font-geist-sans), var(--font-inter), sans-serif; font-size: .625rem; font-weight: 700; text-transform: uppercase; letter-spacing: .12em; color: rgba(195,197,217,0.50); margin-bottom: 1rem; }
  .wc-stat-num { font-family: var(--font-montserrat), sans-serif; font-size: 2.5rem; font-weight: 800; letter-spacing: -.04em; line-height: 1; }
  .wc-progress-track { height: 6px; background: rgba(183,196,255,0.08); border-radius: 9999px; overflow: hidden; margin-top: 1rem; }
  .wc-progress-fill { height: 100%; border-radius: 9999px; background: #00dbe9; box-shadow: 0 0 8px rgba(0,219,233,0.50); transition: width .5s ease; }
  .wc-add-widget { display: flex; align-items: center; justify-content: center; flex-direction: column; gap: .5rem; border: 2px dashed rgba(183,196,255,0.10); cursor: pointer; transition: border-color .2s; }
  .wc-add-widget:hover { border-color: rgba(0,82,255,0.30); }

  /* ── Spinner ── */
  .wc-spinner-wrap { display: flex; align-items: center; justify-content: center; min-height: 400px; }
  .wc-spinner { width: 36px; height: 36px; border: 3px solid rgba(183,196,255,0.10); border-top-color: #00dbe9; border-radius: 9999px; animation: wc-spin .7s linear infinite; }
`

// ─── Component ────────────────────────────────────────────────────────────────
export default function WeeklyCalendar({ courts, todayStr, clubSlug }: Props) {
  const [gridStart] = useState(() => Math.max(getARTNow().hour - 1, 8))
  const totalHours = GRID_END_HOUR - gridStart
  const gridHeight = totalHours * HOUR_PX

  const [viewMode, setViewMode]     = useState<ViewMode>('day')
  const [weekMonday, setWeekMonday] = useState<string>(() => getMondayStr(todayStr))
  const [selDay, setSelDay]         = useState<string>(todayStr)
  const [monthView, setMonthView]   = useState(() => {
    const [y, m] = todayStr.split('-').map(Number)
    return { year: y, month: m }
  })
  const [weekData, setWeekData]   = useState<WeekData | null>(null)
  const [dayData, setDayData]     = useState<DayData | null>(null)
  const [monthData, setMonthData] = useState<MonthData | null>(null)
  const [loading, setLoading] = useState(true)
  const [nowTime, setNowTime] = useState(() => getARTNow())
  const router = useRouter()

  const nowPx    = (nowTime.hour - gridStart + nowTime.min / 60) * HOUR_PX
  const nowLabel = `${String(nowTime.hour).padStart(2,'0')}:${String(nowTime.min).padStart(2,'0')}`
  const courtColorMap = Object.fromEntries(courts.map((c, i) => [c.name, COURT_COLORS[i % COURT_COLORS.length]]))

  const fetchWeek = useCallback(async (monday: string) => {
    setLoading(true)
    try {
      const r = await fetch(`/api/bookings/week?date=${monday}`)
      if (r.ok) setWeekData(await r.json()); else setWeekData(null)
    } catch { setWeekData(null) }
    finally { setLoading(false) }
  }, [])

  const fetchDay = useCallback(async (day: string) => {
    setLoading(true)
    try {
      const r = await fetch(`/api/bookings/week?date=${getMondayStr(day)}`)
      if (r.ok) {
        const data: WeekData = await r.json()
        setDayData(data.days.find(d => d.date === day) ?? null)
      } else setDayData(null)
    } catch { setDayData(null) }
    finally { setLoading(false) }
  }, [])

  const fetchMonth = useCallback(async (year: number, month: number) => {
    setLoading(true)
    try {
      const r = await fetch(`/api/bookings/month?year=${year}&month=${month}`)
      if (r.ok) setMonthData(await r.json()); else setMonthData(null)
    } catch { setMonthData(null) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { if (viewMode === 'week')  fetchWeek(weekMonday)                        }, [viewMode, weekMonday, fetchWeek])
  useEffect(() => { if (viewMode === 'day')   fetchDay(selDay)                             }, [viewMode, selDay, fetchDay])
  useEffect(() => { if (viewMode === 'month') fetchMonth(monthView.year, monthView.month)  }, [viewMode, monthView, fetchMonth])

  useEffect(() => {
    const id = setInterval(() => setNowTime(getARTNow()), 60_000)
    return () => clearInterval(id)
  }, [])

  const goToDay = (day: string) => { setSelDay(day); setViewMode('day') }
  const weekContainsToday = weekMonday <= todayStr && shiftDate(weekMonday, 6) >= todayStr
  const displayDays    = weekData?.days ?? []
  const displayDayBks  = dayData?.bookings ?? []
  const nWeekCourts    = Math.max(courts.length, 1)
  const weekTotalCols  = displayDays.length * nWeekCourts
  const weekGridCols   = `44px repeat(${weekTotalCols}, 1fr)`
  const weekMinWidth   = 44 + weekTotalCols * 52

  // Derived stats from week data
  const weekStats = useMemo(() => {
    if (!weekData) return null
    const total     = weekData.days.reduce((s, d) => s + d.bookings.length, 0)
    const confirmed = weekData.days.reduce((s, d) => s + d.bookings.filter(b => b.status === 'confirmed' || b.status === 'completed').length, 0)
    const today     = weekData.days.find(d => d.date === todayStr)
    const todayCount = today?.bookings.filter(b => b.status !== 'cancelled').length ?? 0
    const occupancy  = total > 0 ? Math.round(confirmed / total * 100) : 0
    return { total, confirmed, todayCount, occupancy }
  }, [weekData, todayStr])

  // Header date label
  const headerDateLabel = useMemo(() => {
    if (viewMode === 'week') {
      return weekData ? formatWeekLabel(weekData.days) : weekLabelFromMonday(weekMonday)
    }
    if (viewMode === 'day') return formatDayLabel(selDay)
    return `${MONTH_NAMES[monthView.month - 1]} ${monthView.year}`
  }, [viewMode, weekData, weekMonday, selDay, monthView])

  // ── Time grid renderer ──────────────────────────────────────────────────────
  const renderGrid = (
    cols: { id: string; isToday: boolean; bookings: BookingWithCourt[] }[],
    showNow: boolean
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

        {/* Day/court columns — each measures its own width to compute maxLanes */}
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

  // ── Navigation helpers ──────────────────────────────────────────────────────
  function prevNav() {
    if (viewMode === 'week') setWeekMonday(shiftDate(weekMonday, -7))
    else if (viewMode === 'day') setSelDay(shiftDate(selDay, -1))
    else setMonthView(mv => mv.month === 1 ? { year: mv.year - 1, month: 12 } : { ...mv, month: mv.month - 1 })
  }
  function nextNav() {
    if (viewMode === 'week') setWeekMonday(shiftDate(weekMonday, 7))
    else if (viewMode === 'day') setSelDay(shiftDate(selDay, 1))
    else setMonthView(mv => mv.month === 12 ? { year: mv.year + 1, month: 1 } : { ...mv, month: mv.month + 1 })
  }

  // ────────────────────────────────────────────────────────────────────────────
  return (
    <div className="wc-root">
      <style dangerouslySetInnerHTML={{ __html: wcCss }} />

      {/* ── CALENDAR HEADER ── */}
      <div className="wc-header">
        <div>
          <h2 className="wc-title">Calendario de Canchas</h2>
          <div className="wc-date-range">
            <svg width="20" height="20" viewBox="0 0 256 256" fill="none" aria-hidden="true">
              <path d="M208 32h-24v-8a8 8 0 0 0-16 0v8H88v-8a8 8 0 0 0-16 0v8H48a16 16 0 0 0-16 16v160a16 16 0 0 0 16 16h160a16 16 0 0 0 16-16V48a16 16 0 0 0-16-16Zm0 176H48V112h160Zm0-112H48V48h24v8a8 8 0 0 0 16 0v-8h80v8a8 8 0 0 0 16 0v-8h24Z" fill="currentColor"/>
            </svg>
            <span>{headerDateLabel}</span>
          </div>
        </div>

        <div className="wc-header-right">
          {/* View switcher */}
          <div className="wc-view-group" role="group" aria-label="Vista">
            {(['day','week','month'] as ViewMode[]).map(v => (
              <button
                key={v}
                className={`wc-view-btn${viewMode === v ? ' wc-view-btn-active' : ''}`}
                onClick={() => setViewMode(v)}
                aria-pressed={viewMode === v}
              >
                {v === 'day' ? 'Día' : v === 'week' ? 'Semana' : 'Mes'}
              </button>
            ))}
          </div>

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
        <button className="wc-nav-btn" onClick={prevNav} aria-label="Anterior">‹</button>
        <span className="wc-week-label">{headerDateLabel}</span>
        <button className="wc-nav-btn" onClick={nextNav} aria-label="Siguiente">›</button>
        <button className="wc-today-btn" onClick={() => { goToDay(todayStr); setWeekMonday(getMondayStr(todayStr)) }}>
          Hoy
        </button>
      </div>


      {/* ── WEEK VIEW ── */}
      {viewMode === 'week' && (loading ? <WcSpinner /> : (
        <div className="wc-glass">
          <div className="wc-grid-wrap">
            <div style={{ minWidth: `${weekMinWidth}px` }}>

              {/* Day header row — each day spans nWeekCourts sub-columns */}
              <div className="wc-day-header-row" style={{ display: 'grid', gridTemplateColumns: weekGridCols }}>
                <div />
                {displayDays.map(day => {
                  const isToday = day.date === todayStr
                  return (
                    <div key={day.date} style={{ gridColumn: `span ${nWeekCourts}`, borderLeft: '1px solid rgba(183,196,255,0.05)' }}>
                      <button className="wc-day-header-cell" style={{ width: '100%' }} onClick={() => goToDay(day.date)}>
                        <p className="wc-day-label" style={{ color: isToday ? '#00dbe9' : 'rgba(195,197,217,0.50)', marginBottom: '4px' }}>
                          {day.label.split(' ')[0]}
                        </p>
                        <span className="wc-day-num" style={{
                          color:      isToday ? '#002022' : '#d4e4fa',
                          background: isToday ? '#00dbe9' : 'transparent',
                          boxShadow:  isToday ? '0 0 12px rgba(0,219,233,0.40)' : 'none',
                        }}>
                          {parseInt(day.date.split('-')[2])}
                        </span>
                      </button>
                    </div>
                  )
                })}
              </div>

              {/* Court sub-header row */}
              {courts.length > 1 && (
                <div style={{
                  display: 'grid', gridTemplateColumns: weekGridCols,
                  borderBottom: '1px solid rgba(183,196,255,0.08)',
                  background: 'rgba(5,20,36,0.60)',
                }}>
                  <div />
                  {displayDays.flatMap(day =>
                    courts.map((court, i) => (
                      <div key={`${day.date}-${court.id}`} style={{
                        padding: '4px 5px', borderLeft: '1px solid rgba(183,196,255,0.05)',
                        display: 'flex', alignItems: 'center', gap: '4px',
                      }}>
                        <span style={{
                          width: '5px', height: '5px', borderRadius: '2px', flexShrink: 0,
                          background: COURT_COLORS[i % COURT_COLORS.length].border,
                        }} />
                        <span style={{
                          fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
                          fontSize: '.5rem', fontWeight: 700, color: 'rgba(195,197,217,0.45)',
                          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        }}>
                          {court.name}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Time grid — one DayCol per court per day */}
              <div style={{ position: 'relative' }}>
                <div style={{ display: 'grid', gridTemplateColumns: weekGridCols }}>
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

                  {displayDays.flatMap(day =>
                    courts.map(court => (
                      <DayCol
                        key={`${day.date}-${court.id}`}
                        bookings={day.bookings.filter(b => b.court.name === court.name)}
                        isToday={day.date === todayStr}
                        gridHeight={gridHeight}
                        totalHours={totalHours}
                        gridStart={gridStart}
                        nowPx={day.date === todayStr && weekContainsToday ? nowPx : -1}
                        courtColorMap={courtColorMap}
                        onBookingClick={id => router.push(`/dashboard/bookings/${id}`)}
                      />
                    ))
                  )}
                </div>

                {/* Now indicator */}
                {weekContainsToday && nowPx >= 0 && nowPx <= gridHeight && (
                  <div className="wc-now-overlay" style={{ top: `${nowPx}px` }}>
                    <div className="wc-now-label"><span className="wc-now-label-text">{nowLabel}</span></div>
                    <div className="wc-now-dot" />
                    <div className="wc-now-line" />
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>
      ))}

      {/* ── DAY VIEW ── */}
      {viewMode === 'day' && (loading ? <WcSpinner /> : (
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
                  isToday: selDay === todayStr,
                  bookings: displayDayBks.filter(b => b.court.name === c.name),
                })),
                selDay === todayStr
              )}
            </div>
          </div>
        </div>
      ))}

      {/* ── MONTH VIEW ── */}
      {viewMode === 'month' && (
        <div className="wc-glass">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', borderBottom: '1px solid rgba(183,196,255,0.06)' }}>
            {DAY_LABELS.map(d => (
              <div key={d} style={{ padding: '10px 4px', textAlign: 'center', fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif', fontWeight: 700, fontSize: '.625rem', color: 'rgba(195,197,217,0.40)', textTransform: 'uppercase', letterSpacing: '.10em' }}>
                {d}
              </div>
            ))}
          </div>
          {loading ? (
            <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="wc-spinner" />
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
              {getMonthCells(monthView.year, monthView.month).map((cell, idx) => {
                const isToday = cell.date === todayStr
                const info    = monthData?.byDate[cell.date]
                return (
                  <div
                    key={idx}
                    className="wc-month-cell"
                    onClick={() => cell.isCurrentMonth && goToDay(cell.date)}
                    style={{
                      background: isToday ? 'rgba(0,82,255,0.06)' : 'transparent',
                      cursor:     cell.isCurrentMonth ? 'pointer' : 'default',
                    }}
                  >
                    <span className="wc-month-day-num" style={{
                      color:      isToday ? '#002022' : cell.isCurrentMonth ? '#d4e4fa' : 'rgba(195,197,217,0.18)',
                      background: isToday ? '#0052ff'  : 'transparent',
                      boxShadow:  isToday ? '0 0 10px rgba(0,82,255,0.40)' : 'none',
                    }}>
                      {cell.dayNum}
                    </span>
                    {cell.isCurrentMonth && info?.bookings.slice(0, 2).map(b => {
                      const cc          = courtColorMap[b.courtName] ?? COURT_COLORS[0]
                      const isCancelled = b.status === 'cancelled' || b.status === 'no_show'
                      return (
                        <div
                          key={b.id}
                          className="wc-month-booking"
                          onClick={e => { e.stopPropagation(); router.push(`/dashboard/bookings/${b.id}`) }}
                          style={{
                            background: isCancelled ? 'rgba(183,196,255,0.06)' : cc.border,
                            opacity: isCancelled ? 0.5 : 1,
                            cursor: 'pointer',
                          }}
                        >
                          {formatHM(b.startTime)} {b.playerName}
                        </div>
                      )
                    })}
                    {cell.isCurrentMonth && info && info.count > 2 && (
                      <div style={{ marginTop: '2px', fontFamily: 'var(--font-inter), sans-serif', fontSize: '.5625rem', color: '#00dbe9', fontWeight: 600, paddingLeft: '4px' }}>
                        +{info.count - 2} más
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ── COURT LEGEND ── */}
      {courts.length > 1 && viewMode !== 'month' && (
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

      {/* ── STATS SECTION ── */}
      {viewMode === 'week' && weekStats && (
        <div className="wc-stats-grid" aria-label="Estadísticas de la semana">
          {/* Ocupación */}
          <div className="wc-stat-card">
            <p className="wc-stat-sublabel">Ocupación total</p>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
              <span className="wc-stat-num" style={{ color: '#00dbe9' }}>{weekStats.occupancy}%</span>
              <span style={{ fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif', fontSize: '.8125rem', fontWeight: 700, color: '#00dbe9', display: 'flex', alignItems: 'center', gap: '.25rem' }}>
                <svg width="14" height="14" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M232 208a8 8 0 0 1-8 8H32a8 8 0 0 1 0-16h192a8 8 0 0 1 8 8Zm-42.34-82.34-48-48a8 8 0 0 0-11.32 0l-48 48a8 8 0 0 0 11.32 11.31L120 101.65V192a8 8 0 0 0 16 0v-90.35l26.34 26.35a8 8 0 0 0 11.32-11.31Z"/></svg>
                {weekStats.confirmed}/{weekStats.total}
              </span>
            </div>
            <div className="wc-progress-track">
              <div className="wc-progress-fill" style={{ width: `${Math.min(weekStats.occupancy, 100)}%` }} />
            </div>
          </div>

          {/* Reservas hoy */}
          <div className="wc-stat-card">
            <p className="wc-stat-sublabel">Reservas hoy</p>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
              <span className="wc-stat-num" style={{ color: '#b7c4ff' }}>{weekStats.todayCount}</span>
              <span style={{ fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif', fontSize: '.8125rem', fontWeight: 700, color: 'rgba(195,197,217,0.50)' }}>
                esta semana: {weekStats.total}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '3px', marginTop: '1rem' }}>
              {Array.from({ length: Math.min(weekStats.total, 8) }).map((_, i) => (
                <div key={i} style={{ flex: 1, height: '8px', borderRadius: '3px', background: i < weekStats.confirmed ? '#b7c4ff' : 'rgba(183,196,255,0.10)' }} />
              ))}
            </div>
          </div>

          {/* Confirmadas */}
          <div className="wc-stat-card">
            <p className="wc-stat-sublabel">Pendientes pago</p>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
              <span className="wc-stat-num" style={{ color: '#d4e4fa' }}>
                {String(weekStats.total - weekStats.confirmed).padStart(2, '0')}
              </span>
              {weekStats.total - weekStats.confirmed > 0 && (
                <span style={{ fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif', fontSize: '.75rem', fontWeight: 700, color: '#ff6b6b', display: 'flex', alignItems: 'center', gap: '.25rem' }}>
                  <svg width="14" height="14" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M236.8 188.09 149.35 36.22a24.76 24.76 0 0 0-42.7 0L19.2 188.09a23.51 23.51 0 0 0 0 23.72A24.35 24.35 0 0 0 40.55 224h174.9a24.35 24.35 0 0 0 21.33-12.19 23.51 23.51 0 0 0 .02-23.72ZM120 104a8 8 0 0 1 16 0v40a8 8 0 0 1-16 0Zm8 88a12 12 0 1 1 12-12 12 12 0 0 1-12 12Z"/></svg>
                  Crítico
                </span>
              )}
            </div>
            <div style={{ marginTop: '1rem' }}>
              <button style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif', fontSize: '.75rem', fontWeight: 700, color: '#0052ff', textDecoration: 'underline', textUnderlineOffset: '3px', padding: 0 }}>
                Ver lista de cobros
              </button>
            </div>
          </div>

          {/* Add widget */}
          <div className="wc-stat-card wc-add-widget" role="button" tabIndex={0} aria-label="Añadir widget">
            <svg width="28" height="28" viewBox="0 0 256 256" fill="#0052ff" aria-hidden="true"><path d="M224 128a8 8 0 0 1-8 8h-80v80a8 8 0 0 1-16 0v-80H40a8 8 0 0 1 0-16h80V40a8 8 0 0 1 16 0v80h80a8 8 0 0 1 8 8Z"/></svg>
            <p style={{ fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif', fontWeight: 700, fontSize: '.875rem', color: 'rgba(195,197,217,0.60)', marginTop: '.25rem' }}>
              Añadir Widget
            </p>
          </div>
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
