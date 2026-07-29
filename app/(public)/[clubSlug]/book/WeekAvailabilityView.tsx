'use client'

import { useState, useEffect, useCallback } from 'react'

// ── Types ────────────────────────────────────────────────────────────────────

type WeekSlot = {
  courtId: string
  courtName: string
  courtAbbr: string
  start: string
  end: string
  price: number
}

type DayData = {
  date: string
  dayName: string
  dayNum: number
  monthName: string
  slots: WeekSlot[]
}

type WeekData = {
  weekStart: string
  days: DayData[]
}

export type WeekSlotSel = {
  date: string
  dayLabel: string
  courtId: string
  courtName: string
  courtAbbr: string
  start: string
  end: string
  price: number
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function getARTMondayStr(): string {
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/Buenos_Aires',
  }).format(new Date())
  const d = new Date(today + 'T12:00:00')
  const dow = d.getDay()
  d.setDate(d.getDate() + (dow === 0 ? -6 : 1 - dow))
  return d.toISOString().slice(0, 10)
}

function getARTToday(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/Buenos_Aires',
  }).format(new Date())
}

function shiftWeek(weekStart: string, delta: number): string {
  const d = new Date(weekStart + 'T12:00:00')
  d.setDate(d.getDate() + delta * 7)
  return d.toISOString().slice(0, 10)
}

// ── CSS ──────────────────────────────────────────────────────────────────────

const css = `
  .wav-wrap { padding-bottom: 2rem; }

  .wav-nav {
    display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 1.25rem; flex-wrap: wrap; gap: .75rem;
  }
  .wav-nav-left { display: flex; align-items: center; gap: .5rem; }
  .wav-nav-btn {
    width: 34px; height: 34px; border-radius: .5rem;
    background: rgba(18,33,49,.80); border: 1px solid rgba(183,196,255,.10);
    color: rgba(195,197,217,.60); cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    font-size: 1.125rem; line-height: 1; transition: all .12s;
  }
  .wav-nav-btn:hover { background: rgba(39,54,71,.80); color: #d4e4fa; }
  .wav-nav-range {
    font-family: var(--font-montserrat),sans-serif;
    font-size: .875rem; font-weight: 700; color: #d4e4fa; white-space: nowrap;
  }
  .wav-today-btn {
    padding: .375rem 1rem; border-radius: 999px;
    background: rgba(0,219,233,.10); border: 1px solid rgba(0,219,233,.20);
    color: #00dbe9; font-family: var(--font-montserrat),sans-serif;
    font-size: .625rem; font-weight: 700; letter-spacing: .10em; text-transform: uppercase;
    cursor: pointer; white-space: nowrap; transition: background .12s;
  }
  .wav-today-btn:hover { background: rgba(0,219,233,.18); }

  .wav-grid-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; padding-bottom: .25rem; }
  .wav-grid {
    display: grid;
    grid-template-columns: repeat(7, minmax(110px, 1fr));
    border: 1px solid rgba(183,196,255,.08);
    border-radius: 1rem; overflow: hidden;
    background: rgba(18,33,49,.35);
    backdrop-filter: blur(12px);
    min-width: 700px;
  }

  .wav-day-col { border-right: 1px solid rgba(183,196,255,.06); }
  .wav-day-col:last-child { border-right: none; }

  .wav-day-header {
    padding: .75rem .5rem; text-align: center;
    border-bottom: 1px solid rgba(183,196,255,.07);
    background: rgba(5,20,36,.35);
  }
  .wav-day-name {
    font-family: var(--font-montserrat),sans-serif;
    font-size: .5rem; font-weight: 700; letter-spacing: .14em;
    text-transform: uppercase; color: rgba(195,197,217,.38); margin-bottom: .25rem;
  }
  .wav-day-num-wrap {
    display: inline-flex; align-items: center; justify-content: center;
    width: 28px; height: 28px; border-radius: 50%;
  }
  .wav-day-num {
    font-family: var(--font-montserrat),sans-serif;
    font-size: .9375rem; font-weight: 800; line-height: 1;
  }
  .wav-day-today .wav-day-num-wrap { background: #00dbe9; }
  .wav-day-today .wav-day-num { color: #001f22; }
  .wav-day-normal .wav-day-num { color: #d4e4fa; }

  .wav-slots { padding: .5rem; display: flex; flex-direction: column; gap: .3125rem; min-height: 80px; }
  .wav-slot-chip {
    width: 100%; padding: .4375rem .5rem; border-radius: .4375rem;
    border: 1px solid rgba(67,70,86,.15); cursor: pointer;
    font-family: var(--font-montserrat),sans-serif;
    background: rgba(39,54,71,.55); color: rgba(195,197,217,.75);
    text-align: left; transition: all .12s;
    display: flex; flex-direction: column; gap: 1px;
  }
  .wav-slot-chip:hover {
    background: rgba(0,82,255,.20); border-color: rgba(0,82,255,.38); color: #d4e4fa;
  }
  .wav-slot-sel {
    background: linear-gradient(135deg,rgba(0,64,160,.65),rgba(0,180,240,.40)) !important;
    border-color: rgba(0,190,240,.55) !important;
    box-shadow: 0 0 0 2px rgba(0,190,240,.14) !important;
    color: #fff !important;
  }
  .wav-slot-time { font-size: .6875rem; font-weight: 800; line-height: 1.15; }
  .wav-slot-price { font-size: .5rem; opacity: .58; line-height: 1.1; }
  .wav-empty {
    padding: .75rem .5rem; text-align: center;
    font-family: var(--font-montserrat),sans-serif;
    font-size: .5625rem; color: rgba(195,197,217,.22);
  }

  .wav-loading {
    display: flex; align-items: center; justify-content: center; min-height: 220px;
  }
  .wav-spinner {
    width: 26px; height: 26px;
    border: 3px solid rgba(183,196,255,.10); border-top-color: #00dbe9;
    border-radius: 50%; animation: wav-spin .7s linear infinite;
  }
  @keyframes wav-spin { to { transform: rotate(360deg); } }
`

// ── Component ─────────────────────────────────────────────────────────────────

interface Props {
  clubSlug: string
  selected: WeekSlotSel | null
  onSelect: (slot: WeekSlotSel | null) => void
}

export default function WeekAvailabilityView({ clubSlug, selected, onSelect }: Props) {
  const today = getARTToday()
  const [weekStart, setWeekStart] = useState(getARTMondayStr)
  const [weekData, setWeekData] = useState<WeekData | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchWeek = useCallback(async (start: string) => {
    setLoading(true)
    try {
      const res = await fetch(
        `/api/public/${encodeURIComponent(clubSlug)}/week?weekStart=${start}`,
      )
      if (res.ok) setWeekData(await res.json())
      else setWeekData(null)
    } catch {
      setWeekData(null)
    } finally {
      setLoading(false)
    }
  }, [clubSlug])

  useEffect(() => { fetchWeek(weekStart) }, [weekStart, fetchWeek])

  const weekLabel = weekData?.days.length
    ? `${weekData.days[0].dayName} ${weekData.days[0].dayNum} — ${weekData.days[6].dayName} ${weekData.days[6].dayNum} ${weekData.days[6].monthName}`
    : '...'

  function goToPrev() { setWeekStart(s => shiftWeek(s, -1)); onSelect(null) }
  function goToNext() { setWeekStart(s => shiftWeek(s, 1)); onSelect(null) }
  function goToNow()  { setWeekStart(getARTMondayStr()); onSelect(null) }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="wav-wrap">

        {/* Week navigator */}
        <div className="wav-nav">
          <div className="wav-nav-left">
            <button type="button" className="wav-nav-btn" onClick={goToPrev} aria-label="Semana anterior">‹</button>
            <span className="wav-nav-range">{weekLabel}</span>
            <button type="button" className="wav-nav-btn" onClick={goToNext} aria-label="Semana siguiente">›</button>
          </div>
          <button type="button" className="wav-today-btn" onClick={goToNow}>Esta semana</button>
        </div>

        {loading ? (
          <div className="wav-loading"><div className="wav-spinner" /></div>
        ) : (
          <div className="wav-grid-wrap">
            <div className="wav-grid">
              {weekData?.days.map(day => {
                const isToday = day.date === today
                return (
                  <div key={day.date} className="wav-day-col">
                    <div className={`wav-day-header ${isToday ? 'wav-day-today' : 'wav-day-normal'}`}>
                      <div className="wav-day-name">{day.dayName}</div>
                      <div className="wav-day-num-wrap">
                        <span className="wav-day-num">{day.dayNum}</span>
                      </div>
                    </div>
                    <div className="wav-slots">
                      {day.slots.length === 0 ? (
                        <div className="wav-empty">Sin turnos</div>
                      ) : day.slots.map((slot, idx) => {
                        const isSel =
                          selected?.date === day.date &&
                          selected?.courtId === slot.courtId &&
                          selected?.start === slot.start
                        return (
                          <button
                            type="button"
                            key={`${slot.courtId}-${slot.start}-${idx}`}
                            className={`wav-slot-chip${isSel ? ' wav-slot-sel' : ''}`}
                            onClick={() =>
                              onSelect(isSel ? null : {
                                date: day.date,
                                dayLabel: `${day.dayName} ${day.dayNum}`,
                                courtId: slot.courtId,
                                courtName: slot.courtName,
                                courtAbbr: slot.courtAbbr,
                                start: slot.start,
                                end: slot.end,
                                price: slot.price,
                              })
                            }
                          >
                            <span className="wav-slot-time">{slot.courtAbbr} — {slot.start}</span>
                            <span className="wav-slot-price">${slot.price.toLocaleString('es-AR')}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

      </div>
    </>
  )
}
