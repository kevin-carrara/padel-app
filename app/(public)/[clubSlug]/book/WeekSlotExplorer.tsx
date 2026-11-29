'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'

// ── Types ────────────────────────────────────────────────────────────────────

type SlotInfo = { start: string; end: string; price: number }
type CourtData = { id: string; name: string; slots: SlotInfo[] }
type DayData   = { date: string; courts: CourtData[] }
type CourtMeta = { surface: string; isIndoor: boolean }

export type DirectSlot = {
  courtId: string; courtName: string; date: string
  start: string; end: string; price: number
}

type DayInfo = {
  date: string
  dayName: string
  dayNum: number
  monthName: string
  isToday: boolean
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function getARTToday(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/Buenos_Aires',
  }).format(new Date())
}

function buildWeekDays(count: number, startOffsetDays: number): DayInfo[] {
  const today = getARTToday()
  const DAY  = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb']
  const MON  = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic']
  const out: DayInfo[] = []
  for (let i = 0; i < count; i++) {
    const d = new Date(today + 'T12:00:00')
    d.setDate(d.getDate() + startOffsetDays + i)
    const dateStr = d.toISOString().slice(0, 10)
    const [, m, dayNum] = dateStr.split('-').map(Number)
    out.push({
      date: dateStr,
      dayName: DAY[d.getDay()],
      dayNum,
      monthName: MON[m - 1],
      isToday: dateStr === today,
    })
  }
  return out
}

const MAX_WEEKS_AHEAD = 8

/** Floor division that handles negative diffs correctly (e.g. -3 days → week -1, not 0) */
function weekOffsetFor(dateStr: string, today: string): number {
  const diffDays = Math.round(
    (new Date(dateStr + 'T12:00:00').getTime() - new Date(today + 'T12:00:00').getTime()) / 86_400_000,
  )
  return Math.floor(diffDays / 7)
}

function fmt(t: string) { return t.slice(0, 5) }
function fmtARS(n: number) { return `$${n.toLocaleString('es-AR')}` }

const SURFACE_LABEL: Record<string, string> = {
  cristal: 'Cristal', moqueta: 'Moqueta', cemento: 'Cemento',
}

// ── CSS ──────────────────────────────────────────────────────────────────────

const css = `
  /* ── Week navigation (admin/encargado) ── */
  .wse-week-nav {
    display: flex; align-items: center; justify-content: space-between;
    gap: .75rem; margin-bottom: 1.125rem; flex-wrap: wrap;
  }
  .wse-week-nav-btn {
    padding: .5rem .875rem; border-radius: .625rem;
    background: rgba(18,33,49,.60); border: 1px solid rgba(183,196,255,.14);
    color: #b7c4ff; cursor: pointer; transition: all .15s;
    font-family: var(--font-montserrat),sans-serif; font-size: .6875rem; font-weight: 700;
    letter-spacing: .04em; white-space: nowrap; flex-shrink: 0;
  }
  .wse-week-nav-btn:hover:not(:disabled) { border-color: rgba(183,196,255,.32); background: rgba(39,54,71,.65); }
  .wse-week-nav-btn:disabled { opacity: .35; cursor: not-allowed; }
  .wse-week-nav-btn-full { display: inline; }
  .wse-week-nav-btn-short { display: none; }
  .wse-week-nav-label {
    font-family: var(--font-montserrat),sans-serif; font-size: .6875rem; font-weight: 700;
    letter-spacing: .08em; text-transform: uppercase; color: rgba(195,197,217,.45);
    text-align: center; flex: 1; min-width: 90px;
  }
  .wse-week-jump-wrap { margin-left: auto; flex-shrink: 0; }
  .wse-week-jump {
    padding: .4375rem .625rem; border-radius: .625rem;
    background: rgba(18,33,49,.60); border: 1px solid rgba(183,196,255,.14);
    color: #d4e4fa; font-family: var(--font-montserrat),sans-serif; font-size: .6875rem;
    font-weight: 600; color-scheme: dark; cursor: pointer; max-width: 100%;
  }
  .wse-week-jump:hover { border-color: rgba(183,196,255,.32); }

  /* Mobile: labels más cortas y el selector de fecha pasa a ocupar su propia fila */
  @media (max-width: 520px) {
    .wse-week-nav { gap: .5rem; }
    .wse-week-nav-btn { padding: .4375rem .625rem; font-size: .625rem; }
    .wse-week-nav-btn-full { display: none; }
    .wse-week-nav-btn-short { display: inline; }
    .wse-week-nav-label { order: -1; width: 100%; min-width: 100%; margin-bottom: .25rem; }
    .wse-week-jump-wrap { margin-left: 0; width: 100%; }
    .wse-week-jump { width: 100%; }
  }

  /* ── Day Picker ── */
  .wse-days-mobile {
    display: none;
    gap: .5rem; overflow-x: auto; -webkit-overflow-scrolling: touch;
    padding-bottom: .625rem; margin-bottom: 1.75rem; scrollbar-width: none;
  }
  .wse-days-mobile::-webkit-scrollbar { display: none; }
  @media (max-width: 767px) { .wse-days-mobile { display: flex; } }

  .wse-layout { display: flex; gap: 0; align-items: flex-start; }

  .wse-days-desktop {
    width: 190px; flex-shrink: 0; padding-right: 1.5rem;
    display: flex; flex-direction: column; gap: .4375rem;
  }
  @media (max-width: 767px) { .wse-days-desktop { display: none; } }

  /* Day button shared */
  .wse-day-btn {
    border: 1px solid rgba(67,70,86,.12);
    background: rgba(18,33,49,.50); border-radius: .875rem;
    cursor: pointer; transition: all .15s;
    font-family: var(--font-montserrat),sans-serif;
  }
  .wse-day-btn:hover { border-color: rgba(183,196,255,.28); background: rgba(39,54,71,.58); }
  .wse-day-active {
    background: linear-gradient(135deg,rgba(0,100,200,.50),rgba(0,180,240,.28)) !important;
    border-color: rgba(0,190,240,.45) !important;
    box-shadow: 0 0 0 2px rgba(0,190,240,.10) !important;
  }

  /* Desktop day button */
  .wse-days-desktop .wse-day-btn {
    width: 100%; padding: .875rem 1rem; text-align: left;
  }
  .wse-day-tag {
    font-size: .5rem; font-weight: 700; letter-spacing: .14em; text-transform: uppercase;
    color: rgba(195,197,217,.38); margin-bottom: .125rem; display: flex; align-items: center; gap: .375rem;
  }
  .wse-day-active .wse-day-tag { color: rgba(195,197,217,.60); }
  .wse-day-today-pill {
    background: rgba(0,219,233,.18); border: 1px solid rgba(0,219,233,.28);
    color: #00dbe9; padding: 0 .375rem; border-radius: 999px;
    font-size: .4375rem; letter-spacing: .10em;
  }
  .wse-day-num-desktop {
    font-size: 1.5rem; font-weight: 800; color: #d4e4fa; line-height: 1.05;
  }
  .wse-day-month-desktop {
    font-size: .5625rem; color: rgba(195,197,217,.40); margin-top: .125rem;
  }

  /* Mobile day button */
  .wse-days-mobile .wse-day-btn {
    padding: .625rem .75rem; flex-shrink: 0; text-align: center; min-width: 60px;
  }
  .wse-day-name-mob {
    font-size: .5rem; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;
    color: rgba(195,197,217,.38); margin-bottom: .125rem;
  }
  .wse-day-active .wse-day-name-mob { color: rgba(195,197,217,.65); }
  .wse-day-num-mob {
    font-size: 1.25rem; font-weight: 800; color: #d4e4fa; line-height: 1.1;
  }
  .wse-day-month-mob { font-size: .5rem; color: rgba(195,197,217,.38); }
  .wse-day-today-dot {
    width: 4px; height: 4px; background: #00dbe9; border-radius: 50%;
    margin: .25rem auto 0;
  }

  /* ── Content ── */
  .wse-content { flex: 1; min-width: 0; }

  .wse-header {
    display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 1.125rem; flex-wrap: wrap; gap: .625rem;
  }
  .wse-header-left { display: flex; align-items: center; gap: .625rem; flex-wrap: wrap; }
  .wse-title {
    font-family: var(--font-montserrat),sans-serif;
    font-size: 1.25rem; font-weight: 800; color: #d4e4fa; letter-spacing: -.02em;
  }
  .wse-count {
    display: inline-flex; align-items: center; gap: .25rem;
    padding: .1875rem .625rem; border-radius: 999px;
    background: rgba(0,82,255,.15); border: 1px solid rgba(0,82,255,.22);
    font-family: var(--font-montserrat),sans-serif; font-size: .5rem; font-weight: 700;
    letter-spacing: .12em; text-transform: uppercase; color: #b7c4ff;
  }
  .wse-refresh {
    width: 34px; height: 34px; border-radius: .5rem;
    background: rgba(18,33,49,.80); border: 1px solid rgba(183,196,255,.10);
    color: rgba(195,197,217,.55); cursor: pointer; display: flex;
    align-items: center; justify-content: center; font-size: 1rem; transition: all .12s;
  }
  .wse-refresh:hover { background: rgba(39,54,71,.80); color: #d4e4fa; }
  @keyframes wse-spin { to { transform: rotate(360deg); } }
  .wse-spinning { animation: wse-spin .55s linear; }

  /* Tabs */
  .wse-tabs {
    display: flex; gap: .25rem; background: rgba(5,15,30,.60);
    padding: .25rem; border-radius: .875rem; border: 1px solid rgba(67,70,86,.08);
    margin-bottom: 1rem; width: fit-content;
  }
  .wse-tab {
    padding: .4375rem 1rem; border-radius: .625rem; border: none; cursor: pointer;
    font-family: var(--font-montserrat),sans-serif; font-size: .5625rem; font-weight: 700;
    letter-spacing: .12em; text-transform: uppercase; transition: all .15s;
    white-space: nowrap;
  }
  .wse-tab-on  { background: #0052ff; color: #fff; box-shadow: 0 0 12px rgba(0,82,255,.28); }
  .wse-tab-off { background: none; color: rgba(195,197,217,.45); }
  .wse-tab-off:hover { color: #d4e4fa; }

  /* Court filter */
  .wse-filters { display: flex; gap: .375rem; flex-wrap: wrap; margin-bottom: 1.25rem; }
  .wse-f-btn {
    padding: .3125rem .75rem; border-radius: 999px; border: 1px solid;
    font-family: var(--font-montserrat),sans-serif; font-size: .5rem; font-weight: 700;
    letter-spacing: .10em; text-transform: uppercase; cursor: pointer; transition: all .14s;
    white-space: nowrap;
  }
  .wse-f-on  { background: rgba(0,219,233,.14); border-color: rgba(0,219,233,.32); color: #00dbe9; }
  .wse-f-off { background: rgba(18,33,49,.55); border-color: rgba(67,70,86,.14); color: rgba(195,197,217,.48); }
  .wse-f-off:hover { border-color: rgba(183,196,255,.28); color: #d4e4fa; }

  /* Unified slot grid */
  .wse-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr); gap: .875rem;
  }
  @media (max-width: 1200px) { .wse-grid { grid-template-columns: repeat(3, 1fr); } }
  @media (max-width: 900px)  { .wse-grid { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 480px)  { .wse-grid { grid-template-columns: repeat(2, 1fr); gap: .625rem; } }

  .wse-card {
    background: rgba(18,33,49,.65); border: 1px solid rgba(67,70,86,.12);
    border-radius: 1rem; padding: 1.125rem .875rem;
    cursor: pointer; transition: all .14s;
    display: flex; flex-direction: column; gap: .5rem;
    text-align: center; width: 100%; font-family: var(--font-montserrat),sans-serif;
  }
  .wse-card:hover {
    border-color: rgba(183,196,255,.28); background: rgba(28,46,68,.72);
    transform: translateY(-2px); box-shadow: 0 6px 20px rgba(0,0,0,.28);
  }
  .wse-card-time {
    font-size: 1rem; font-weight: 800; color: #d4e4fa; letter-spacing: -.01em; line-height: 1.15;
  }
  .wse-card-range {
    font-size: .6875rem; font-weight: 500; color: rgba(195,197,217,.45);
  }
  .wse-card-court-name {
    font-size: .6875rem; font-weight: 700; letter-spacing: .04em; color: #00c896;
  }
  .wse-card-type {
    font-size: .5rem; font-weight: 600; letter-spacing: .08em; text-transform: uppercase;
    color: rgba(195,197,217,.40);
  }
  .wse-card-price {
    font-size: .625rem; color: rgba(195,197,217,.35);
  }

  /* Per-court sections */
  .wse-section { margin-bottom: 1.75rem; }
  .wse-section-hdr {
    display: flex; align-items: center; gap: .625rem; margin-bottom: .875rem;
  }
  .wse-section-dot {
    width: 7px; height: 7px; border-radius: 50%;
    background: linear-gradient(135deg,#b7c4ff,#00dbe9); flex-shrink: 0;
  }
  .wse-section-name {
    font-family: var(--font-montserrat),sans-serif;
    font-size: .875rem; font-weight: 700; color: #b7c4ff; white-space: nowrap;
  }
  .wse-section-cnt {
    font-family: var(--font-montserrat),sans-serif;
    font-size: .4375rem; color: rgba(195,197,217,.32);
    font-weight: 600; letter-spacing: .10em; text-transform: uppercase; white-space: nowrap;
  }
  .wse-section-line { flex: 1; height: 1px; background: rgba(67,70,86,.10); }

  .wse-mini-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: .5rem;
  }
  .wse-mini {
    background: rgba(18,33,49,.55); border: 1px solid rgba(67,70,86,.10);
    border-radius: .75rem; padding: .75rem .625rem;
    cursor: pointer; transition: all .12s; text-align: center;
    font-family: var(--font-montserrat),sans-serif; width: 100%;
  }
  .wse-mini:hover {
    border-color: rgba(183,196,255,.28); background: rgba(28,46,68,.65);
    transform: translateY(-1px);
  }
  .wse-mini-time {
    font-size: .9375rem; font-weight: 800; color: #d4e4fa; letter-spacing: -.01em;
  }
  .wse-mini-end {
    font-size: .5625rem; color: rgba(195,197,217,.38); margin-top: .0625rem;
  }
  .wse-mini-price {
    font-size: .5rem; color: rgba(195,197,217,.30); margin-top: .25rem;
  }

  /* States */
  .wse-loading {
    display: flex; align-items: center; justify-content: center;
    min-height: 220px; flex: 1;
  }
  .wse-spinner {
    width: 28px; height: 28px;
    border: 3px solid rgba(183,196,255,.10); border-top-color: #00dbe9;
    border-radius: 50%; animation: wse-load .7s linear infinite;
  }
  @keyframes wse-load { to { transform: rotate(360deg); } }

  .wse-empty {
    display: flex; flex-direction: column; align-items: center;
    justify-content: center; min-height: 180px; gap: .5rem; text-align: center;
  }
  .wse-empty-t {
    font-family: var(--font-montserrat),sans-serif;
    font-size: 1rem; font-weight: 700; color: rgba(195,197,217,.60);
  }
  .wse-empty-d {
    font-family: var(--font-montserrat),sans-serif;
    font-size: .875rem; color: rgba(195,197,217,.30);
  }
`

// ── Component ─────────────────────────────────────────────────────────────────

interface Props {
  clubSlug: string
  courtMeta?: Record<string, CourtMeta>
  /** Admin/encargado del club: permite navegar semanas pasadas/futuras del mes */
  canNavigateWeeks?: boolean
  /** Preseleccionar una cancha puntual (botón "Ver disponibilidad semanal" de una card específica) */
  initialCourtId?: string
  onSlotClick?: (info: DirectSlot) => void
}

export default function WeekSlotExplorer({ clubSlug, courtMeta, canNavigateWeeks = false, initialCourtId, onSlotClick }: Props) {
  const router  = useRouter()
  const today   = getARTToday()

  const [weekOffset, setWeekOffset] = useState(0)
  const days = useMemo(() => buildWeekDays(7, weekOffset * 7), [weekOffset])

  const [selectedDate, setSelectedDate] = useState(today)

  function goToWeek(delta: number) {
    // Hacia atrás no tiene límite — solo se bloquea al llegar a la semana actual (offset 0).
    // Hacia adelante sí se limita a MAX_WEEKS_AHEAD.
    const next = delta < 0 ? weekOffset + delta : Math.min(MAX_WEEKS_AHEAD, weekOffset + delta)
    if (next === weekOffset) return
    setWeekOffset(next)
    const nextDays = buildWeekDays(7, next * 7)
    handleDaySelect(nextDays[0].date)
  }

  function jumpToDate(dateStr: string) {
    if (!dateStr) return
    const offset = Math.min(MAX_WEEKS_AHEAD, weekOffsetFor(dateStr, today))
    setWeekOffset(offset)
    handleDaySelect(dateStr)
  }
  const [viewMode, setViewMode]         = useState<'unified' | 'by-court'>(initialCourtId ? 'by-court' : 'unified')
  const [courtFilter, setCourtFilter]   = useState<string | null>(initialCourtId ?? null)
  const [dayData, setDayData]           = useState<DayData | null>(null)
  const [loading, setLoading]           = useState(true)
  const [refreshKey, setRefreshKey]     = useState(0)

  const fetchDay = useCallback(async (date: string) => {
    setLoading(true)
    try {
      const res = await fetch(
        `/api/public/${encodeURIComponent(clubSlug)}/day?date=${date}`,
      )
      setDayData(res.ok ? await res.json() : null)
    } catch {
      setDayData(null)
    } finally {
      setLoading(false)
    }
  }, [clubSlug])

  useEffect(() => { fetchDay(selectedDate) }, [selectedDate, fetchDay, refreshKey])

  function handleDaySelect(date: string) {
    setSelectedDate(date)
    setCourtFilter(null)
  }

  function handleSlotClick(courtId: string, courtName: string, start: string, end: string, price: number) {
    if (onSlotClick) {
      onSlotClick({ courtId, courtName, date: selectedDate, start, end, price })
    } else {
      const p = new URLSearchParams({ courtId, date: selectedDate, slot: start })
      router.push(`/${clubSlug}/book?${p}`)
    }
  }

  // ── derived ──────────────────────────────────────────────────────────────
  const courts = dayData?.courts ?? []

  const unifiedSlots = useMemo(() => {
    const all = courts.flatMap(c =>
      c.slots.map(s => ({ ...s, courtId: c.id, courtName: c.name })),
    )
    all.sort((a, b) => a.start.localeCompare(b.start))
    return courtFilter ? all.filter(s => s.courtId === courtFilter) : all
  }, [courts, courtFilter])

  const filteredCourts = useMemo(
    () => (courtFilter ? courts.filter(c => c.id === courtFilter) : courts),
    [courts, courtFilter],
  )

  const totalAvailable = viewMode === 'unified'
    ? unifiedSlots.length
    : filteredCourts.reduce((sum, c) => sum + c.slots.length, 0)

  // ── render ────────────────────────────────────────────────────────────────
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />

      {/* Week navigation — solo admin/encargado */}
      {canNavigateWeeks && (
        <div className="wse-week-nav">
          <button
            type="button"
            className="wse-week-nav-btn"
            onClick={() => goToWeek(-1)}
            disabled={weekOffset === 0}
            aria-label="Semana anterior"
          >
            <span className="wse-week-nav-btn-full">← Semana anterior</span>
            <span className="wse-week-nav-btn-short">←</span>
          </button>
          <span className="wse-week-nav-label">
            {weekOffset === 0 ? 'Esta semana' : `Semana del ${days[0].dayNum} de ${days[0].monthName}`}
          </span>
          <button
            type="button"
            className="wse-week-nav-btn"
            onClick={() => goToWeek(1)}
            disabled={weekOffset === MAX_WEEKS_AHEAD}
            aria-label="Semana siguiente"
          >
            <span className="wse-week-nav-btn-full">Semana siguiente →</span>
            <span className="wse-week-nav-btn-short">→</span>
          </button>
          <label className="wse-week-jump-wrap">
            <span className="sr-only">Ir a una fecha específica</span>
            <input
              type="date"
              className="wse-week-jump"
              onChange={e => jumpToDate(e.target.value)}
              aria-label="Ir a una fecha específica"
            />
          </label>
        </div>
      )}

      {/* Mobile day picker */}
      <div className="wse-days-mobile" role="tablist" aria-label="Seleccionar día">
        {days.map(day => (
          <button
            key={day.date}
            type="button"
            role="tab"
            aria-selected={day.date === selectedDate}
            className={`wse-day-btn${day.date === selectedDate ? ' wse-day-active' : ''}`}
            onClick={() => handleDaySelect(day.date)}
          >
            <div className="wse-day-name-mob">{day.dayName}</div>
            <div className="wse-day-num-mob">{day.dayNum}</div>
            <div className="wse-day-month-mob">{day.monthName}</div>
            {day.isToday && <div className="wse-day-today-dot" aria-label="Hoy" />}
          </button>
        ))}
      </div>

      <div className="wse-layout">
        {/* Desktop day picker */}
        <nav className="wse-days-desktop" aria-label="Seleccionar día">
          {days.map(day => (
            <button
              key={day.date}
              type="button"
              className={`wse-day-btn${day.date === selectedDate ? ' wse-day-active' : ''}`}
              onClick={() => handleDaySelect(day.date)}
              aria-current={day.date === selectedDate ? 'date' : undefined}
            >
              <div className="wse-day-tag">
                {day.dayName}
                {day.isToday && <span className="wse-day-today-pill">Hoy</span>}
              </div>
              <div className="wse-day-num-desktop">{day.dayNum}</div>
              <div className="wse-day-month-desktop">{day.monthName}</div>
            </button>
          ))}
        </nav>

        {/* Slot content */}
        <section className="wse-content" aria-label="Horarios disponibles">

          {/* Header */}
          <div className="wse-header">
            <div className="wse-header-left">
              <h2 className="wse-title">Horarios disponibles</h2>
              {!loading && (
                <span className="wse-count">{totalAvailable} disponibles</span>
              )}
            </div>
            <button
              type="button"
              className={`wse-refresh${loading ? ' wse-spinning' : ''}`}
              onClick={() => setRefreshKey(k => k + 1)}
              aria-label="Actualizar"
            >
              ↻
            </button>
          </div>

          {/* View mode tabs */}
          <div className="wse-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'unified'}
              className={`wse-tab ${viewMode === 'unified' ? 'wse-tab-on' : 'wse-tab-off'}`}
              onClick={() => setViewMode('unified')}
            >
              Vista unificada
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'by-court'}
              className={`wse-tab ${viewMode === 'by-court' ? 'wse-tab-on' : 'wse-tab-off'}`}
              onClick={() => setViewMode('by-court')}
            >
              Por cancha
            </button>
          </div>

          {/* Court filter */}
          {!loading && courts.length > 0 && (
            <div className="wse-filters" role="group" aria-label="Filtrar por cancha">
              <button
                type="button"
                className={`wse-f-btn ${!courtFilter ? 'wse-f-on' : 'wse-f-off'}`}
                onClick={() => setCourtFilter(null)}
              >
                Todas las canchas
              </button>
              {courts.map(c => (
                <button
                  key={c.id}
                  type="button"
                  className={`wse-f-btn ${courtFilter === c.id ? 'wse-f-on' : 'wse-f-off'}`}
                  onClick={() => setCourtFilter(courtFilter === c.id ? null : c.id)}
                  aria-pressed={courtFilter === c.id}
                >
                  {c.name}
                </button>
              ))}
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="wse-loading"><div className="wse-spinner" /></div>
          )}

          {/* Vista unificada */}
          {!loading && viewMode === 'unified' && (
            unifiedSlots.length === 0 ? (
              <div className="wse-empty">
                <p className="wse-empty-t">Sin horarios disponibles</p>
                <p className="wse-empty-d">No hay turnos libres para este día.</p>
              </div>
            ) : (
              <div className="wse-grid">
                {unifiedSlots.map((slot, i) => {
                  const meta = courtMeta?.[slot.courtId]
                  const typeLabel = meta
                    ? `${SURFACE_LABEL[meta.surface] ?? meta.surface} · ${meta.isIndoor ? 'Indoor' : 'Outdoor'}`
                    : ''
                  return (
                    <button
                      key={`${slot.courtId}-${slot.start}-${i}`}
                      type="button"
                      className="wse-card"
                      onClick={() => handleSlotClick(slot.courtId, slot.courtName, slot.start, slot.end, slot.price)}
                      aria-label={`Reservar ${fmt(slot.start)} – ${fmt(slot.end)} en ${slot.courtName}`}
                    >
                      <div className="wse-card-time">{fmt(slot.start)} – {fmt(slot.end)}</div>
                      <div className="wse-card-court-name">{slot.courtName}</div>
                      {typeLabel && <div className="wse-card-type">{typeLabel}</div>}
                      <div className="wse-card-price">{fmtARS(slot.price)}</div>
                    </button>
                  )
                })}
              </div>
            )
          )}

          {/* Por cancha */}
          {!loading && viewMode === 'by-court' && (
            filteredCourts.every(c => c.slots.length === 0) ? (
              <div className="wse-empty">
                <p className="wse-empty-t">Sin horarios disponibles</p>
                <p className="wse-empty-d">No hay turnos libres para este día.</p>
              </div>
            ) : (
              <>
                {filteredCourts.map(court => court.slots.length === 0 ? null : (
                  <div key={court.id} className="wse-section">
                    <div className="wse-section-hdr">
                      <div className="wse-section-dot" />
                      <span className="wse-section-name">{court.name}</span>
                      <span className="wse-section-cnt">
                        {court.slots.length} turno{court.slots.length !== 1 ? 's' : ''}
                      </span>
                      <div className="wse-section-line" />
                    </div>
                    <div className="wse-mini-grid">
                      {court.slots.map(slot => (
                        <button
                          key={slot.start}
                          type="button"
                          className="wse-mini"
                          onClick={() => handleSlotClick(court.id, court.name, slot.start, slot.end, slot.price)}
                          aria-label={`Reservar ${fmt(slot.start)} – ${fmt(slot.end)}`}
                        >
                          <div className="wse-mini-time">{fmt(slot.start)}</div>
                          <div className="wse-mini-end">– {fmt(slot.end)}</div>
                          <div className="wse-mini-price">{fmtARS(slot.price)}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </>
            )
          )}

        </section>
      </div>
    </>
  )
}
