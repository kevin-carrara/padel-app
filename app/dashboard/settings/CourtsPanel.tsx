'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import {
  Plus, PencilSimple, Prohibit, CheckCircle, WifiHigh, Lamp,
  TennisBall, Lightning, X, CaretDown,
} from '@phosphor-icons/react'
import { TennisBallLoader } from '@/components/ui/TennisBallLoader'

/* ─── Types (same as CourtsList) ─── */
type DaySchedule = {
  active: boolean
  openTime: string
  closeTime: string
  slotDuration: number
}

type Court = {
  id: string
  name: string
  surface: string
  isIndoor: boolean
  isActive: boolean
  pricePerHour: number | string
  schedules: { dayOfWeek: number; openTime: string; closeTime: string; slotDuration: number }[]
  _count: { bookings: number }
}

/* ─── Constants (same as CourtsList) ─── */
const DAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

const TIME_OPTIONS = [
  ...Array.from({ length: 16 }, (_, i) => {
    const hour = 8 + i
    return `${String(hour).padStart(2, '0')}:00`
  }),
  '00:00',
  '01:00',
]

const SLOT_OPTIONS = [
  { value: 60, label: '60 min' },
  { value: 90, label: '90 min' },
  { value: 120, label: '120 min' },
]

function initDaySchedules(schedules: Court['schedules']): DaySchedule[] {
  return DAYS.map((_, dayIndex) => {
    const existing = schedules.find(s => s.dayOfWeek === dayIndex)
    if (existing) {
      return { active: true, openTime: existing.openTime, closeTime: existing.closeTime, slotDuration: existing.slotDuration }
    }
    return { active: false, openTime: '08:00', closeTime: '01:00', slotDuration: 90 }
  })
}

/* ─── Surface styles ─── */
const SURFACE_GRADIENT: Record<string, string> = {
  cristal: 'linear-gradient(135deg, rgba(0,82,255,0.68) 0%, rgba(0,219,233,0.52) 100%)',
  moqueta: 'linear-gradient(135deg, rgba(0,52,183,0.78) 0%, rgba(18,33,49,0.96) 100%)',
  cemento: 'linear-gradient(135deg, rgba(45,60,82,0.88) 0%, rgba(12,27,44,0.98) 100%)',
}
const SURFACE_SHORT: Record<string, string> = {
  cristal: 'CRISTAL', moqueta: 'MOQUETA', cemento: 'CEMENTO',
}
const SURFACE_FULL: Record<string, string> = {
  cristal: 'Cristal Panorámico', moqueta: 'Moqueta', cemento: 'Cemento',
}

/* ─── CSS ─── */
const cpCss = `
  /* ── CourtsPanel · Luminous Velocity ── */
  .cp-panel { display: flex; flex-direction: column; gap: 1.75rem; }

  /* Section header */
  .cp-section-header {
    display: flex; align-items: center; justify-content: space-between;
    flex-wrap: wrap; gap: .75rem;
  }
  .cp-section-title {
    font-family: var(--font-montserrat), sans-serif;
    font-weight: 800; font-size: 1.125rem; color: #d4e4fa; margin: 0;
  }
  .cp-header-right { display: flex; align-items: center; gap: .625rem; }
  .cp-add-btn {
    display: inline-flex; align-items: center; gap: .375rem;
    padding: .5rem 1.125rem; border-radius: .625rem; border: none; cursor: pointer;
    font-family: var(--font-montserrat), sans-serif;
    font-weight: 700; font-size: .8125rem; color: #051424;
    background: linear-gradient(135deg, #00dbe9 0%, #0052ff 100%);
    box-shadow: 0 3px 14px rgba(0,219,233,0.28);
    transition: opacity .2s, box-shadow .2s;
  }
  .cp-add-btn:hover { opacity: .88; box-shadow: 0 3px 20px rgba(0,219,233,0.40); }

  /* Create form */
  @keyframes cp-slidedown {
    from { opacity: 0; transform: translateY(-8px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .cp-create-form {
    background: rgba(18,33,49,0.40);
    backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(183,196,255,0.12);
    border-top: 1px solid rgba(183,196,255,0.22);
    border-radius: 1.25rem; padding: 1.5rem;
    animation: cp-slidedown .2s ease both;
  }
  .cp-form-title {
    font-family: var(--font-montserrat), sans-serif;
    font-weight: 700; font-size: .875rem; color: #d4e4fa;
    margin: 0 0 1.125rem;
  }
  .cp-form-grid {
    display: grid; grid-template-columns: 1fr 1fr; gap: .875rem; margin-bottom: 1rem;
  }
  .cp-form-label {
    display: block;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5625rem; font-weight: 700; letter-spacing: .14em;
    text-transform: uppercase; color: rgba(195,197,217,0.45); margin-bottom: .375rem;
  }
  .cp-form-input {
    width: 100%; box-sizing: border-box;
    padding: .5625rem .875rem;
    background: rgba(39,54,71,0.30); border: 1px solid rgba(255,255,255,0.07);
    border-radius: .625rem;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .875rem; color: #d4e4fa; outline: none;
    transition: border-color .2s, box-shadow .2s;
  }
  .cp-form-input::placeholder { color: rgba(195,197,217,0.22); }
  .cp-form-input:focus {
    border-color: rgba(0,219,233,0.40); box-shadow: 0 0 0 3px rgba(0,219,233,0.08);
  }
  .cp-form-checkbox-row {
    display: flex; align-items: center; gap: .5rem;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .8125rem; font-weight: 600; color: rgba(195,197,217,0.55);
    padding-bottom: .125rem;
  }
  .cp-form-actions {
    display: flex; align-items: center; gap: .625rem; flex-wrap: wrap;
  }
  .cp-form-submit {
    display: inline-flex; align-items: center; gap: .375rem;
    padding: .5625rem 1.25rem; border-radius: .625rem; border: none; cursor: pointer;
    font-family: var(--font-montserrat), sans-serif;
    font-weight: 700; font-size: .8125rem; color: #051424;
    background: linear-gradient(135deg, #00dbe9 0%, #0052ff 100%);
    transition: opacity .2s;
  }
  .cp-form-submit:disabled { opacity: .5; cursor: not-allowed; }
  .cp-form-cancel {
    padding: .5625rem .875rem; border-radius: .625rem; cursor: pointer;
    background: transparent; border: 1px solid rgba(183,196,255,0.15);
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .8125rem; font-weight: 600; color: rgba(195,197,217,0.45);
    transition: border-color .15s;
  }
  .cp-form-cancel:hover { border-color: rgba(183,196,255,0.28); color: rgba(195,197,217,0.70); }

  /* Courts grid */
  .cp-courts-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(260px, 100%), 1fr));
    gap: 1.125rem;
  }

  /* Court card */
  .cp-court-card {
    background: rgba(18,33,49,0.45);
    backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
    border: 1px solid rgba(183,196,255,0.10);
    border-top: 1px solid rgba(183,196,255,0.18);
    border-radius: 1.25rem; overflow: hidden;
    display: flex; flex-direction: column;
    transition: border-color .2s, transform .2s;
  }
  .cp-court-card:hover { border-color: rgba(183,196,255,0.20); transform: translateY(-2px); }
  .cp-court-card-inactive { opacity: .72; }
  .cp-court-card-inactive .cp-court-header { filter: grayscale(40%) brightness(.80); }

  /* Court card header (gradient image area) */
  .cp-court-header {
    height: 116px; position: relative;
    display: flex; align-items: flex-start; justify-content: space-between;
    padding: .75rem;
  }
  .cp-court-header::after {
    content: '';
    position: absolute; inset: 0;
    background: linear-gradient(to bottom, transparent 40%, rgba(5,20,36,0.60) 100%);
  }
  .cp-status-badge {
    position: relative; z-index: 1;
    display: inline-flex; align-items: center; gap: 4px;
    font-family: var(--font-montserrat), sans-serif;
    font-size: .5rem; font-weight: 800; letter-spacing: .14em;
    text-transform: uppercase; padding: 3px 9px; border-radius: 999px;
  }
  .cp-status-active {
    background: rgba(0,219,233,0.20); color: #00dbe9;
    border: 1px solid rgba(0,219,233,0.35);
  }
  .cp-status-inactive {
    background: rgba(183,196,255,0.10); color: rgba(183,196,255,0.50);
    border: 1px solid rgba(183,196,255,0.18);
  }
  .cp-status-dot {
    width: 5px; height: 5px; border-radius: 999px; flex-shrink: 0;
  }
  .cp-status-active .cp-status-dot { background: #00dbe9; }
  .cp-status-inactive .cp-status-dot { background: rgba(183,196,255,0.50); }
  .cp-surface-badge {
    position: relative; z-index: 1;
    font-family: var(--font-montserrat), sans-serif;
    font-size: .4375rem; font-weight: 800; letter-spacing: .14em;
    text-transform: uppercase; color: rgba(255,255,255,0.65);
    background: rgba(5,20,36,0.50); border-radius: 6px; padding: 3px 7px;
  }

  /* Court body */
  .cp-court-body {
    padding: .875rem 1rem 1rem; flex: 1;
    display: flex; flex-direction: column; gap: .625rem;
  }
  .cp-court-top {
    display: flex; align-items: flex-start; justify-content: space-between; gap: .5rem;
  }
  .cp-court-name {
    font-family: var(--font-montserrat), sans-serif;
    font-weight: 700; font-size: .9375rem; color: #d4e4fa; margin: 0 0 .1875rem;
  }
  .cp-court-meta {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6875rem; color: rgba(195,197,217,0.45); margin: 0;
  }
  .cp-court-amenities {
    display: flex; align-items: center; gap: .5rem;
    color: rgba(183,196,255,0.35); flex-shrink: 0; padding-top: 2px;
  }
  .cp-court-bookings {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5625rem; font-weight: 700; letter-spacing: .10em;
    text-transform: uppercase; color: rgba(195,197,217,0.30);
    margin-top: auto;
  }
  .cp-court-price {
    font-family: var(--font-montserrat), sans-serif;
    font-weight: 800; font-size: .875rem; color: #b7c4ff;
  }

  /* Action buttons */
  .cp-court-actions { display: flex; flex-direction: column; gap: .375rem; margin-top: .25rem; }
  .cp-btn-schedule {
    width: 100%; padding: .5625rem 1rem; border-radius: .625rem; border: none; cursor: pointer;
    font-family: var(--font-montserrat), sans-serif;
    font-weight: 700; font-size: .6875rem; letter-spacing: .04em;
    color: #051424;
    background: linear-gradient(135deg, rgba(0,219,233,0.90) 0%, rgba(0,82,255,0.80) 100%);
    transition: opacity .15s; display: flex; align-items: center; justify-content: center; gap: .375rem;
  }
  .cp-btn-schedule:hover { opacity: .88; }
  .cp-btn-schedule-active {
    background: linear-gradient(135deg, rgba(183,196,255,0.20) 0%, rgba(0,82,255,0.25) 100%);
    color: #b7c4ff; border: 1px solid rgba(183,196,255,0.25);
  }
  .cp-btns-row { display: flex; gap: .375rem; }
  .cp-btn-ghost-sm {
    flex: 1; padding: .4375rem .625rem; border-radius: .5625rem; cursor: pointer;
    background: transparent; border: 1px solid rgba(183,196,255,0.14);
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6875rem; font-weight: 600; color: rgba(195,197,217,0.50);
    transition: all .15s; display: flex; align-items: center; justify-content: center; gap: .3rem;
  }
  .cp-btn-ghost-sm:hover { border-color: rgba(183,196,255,0.28); color: #b7c4ff; }
  .cp-btn-ghost-danger {
    color: rgba(255,107,107,0.65); border-color: rgba(255,107,107,0.18);
  }
  .cp-btn-ghost-danger:hover { color: #ff6b6b; border-color: rgba(255,107,107,0.35); }
  .cp-btn-ghost-teal { color: rgba(0,219,233,0.65); border-color: rgba(0,219,233,0.20); }
  .cp-btn-ghost-teal:hover { color: #00dbe9; border-color: rgba(0,219,233,0.40); }

  /* New court placeholder */
  .cp-new-card {
    background: rgba(18,33,49,0.20);
    border: 1.5px dashed rgba(183,196,255,0.18);
    border-radius: 1.25rem;
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    gap: .5rem; padding: 2rem 1rem;
    cursor: pointer; transition: border-color .15s, background .15s;
    min-height: 230px;
  }
  .cp-new-card:hover {
    border-color: rgba(0,219,233,0.35); background: rgba(0,219,233,0.04);
  }
  .cp-new-card-icon {
    width: 40px; height: 40px; border-radius: .75rem;
    background: rgba(183,196,255,0.08); border: 1px solid rgba(183,196,255,0.15);
    display: flex; align-items: center; justify-content: center;
    color: rgba(183,196,255,0.35);
    transition: border-color .15s, background .15s;
  }
  .cp-new-card:hover .cp-new-card-icon {
    background: rgba(0,219,233,0.10); border-color: rgba(0,219,233,0.30); color: #00dbe9;
  }
  .cp-new-card-label {
    font-family: var(--font-montserrat), sans-serif;
    font-weight: 700; font-size: .875rem; color: rgba(195,197,217,0.40); margin: 0;
  }
  .cp-new-card-sub {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6875rem; color: rgba(195,197,217,0.25); margin: 0;
  }

  /* Schedule panel */
  .cp-schedule-panel {
    background: rgba(18,33,49,0.45);
    backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(0,219,233,0.12);
    border-top: 1px solid rgba(0,219,233,0.22);
    border-radius: 1.25rem; overflow: hidden;
    animation: cp-slidedown .2s ease both;
  }
  .cp-sch-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 1.125rem 1.5rem 1rem;
    border-bottom: 1px solid rgba(255,255,255,0.055);
    flex-wrap: wrap; gap: .75rem;
  }
  .cp-sch-title {
    font-family: var(--font-montserrat), sans-serif;
    font-weight: 700; font-size: .9375rem; color: #d4e4fa; margin: 0;
  }
  .cp-sch-subtitle {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; color: rgba(195,197,217,0.40); margin: .125rem 0 0;
  }
  .cp-sch-close {
    width: 28px; height: 28px; border-radius: 8px; border: none; cursor: pointer;
    background: rgba(183,196,255,0.08); color: rgba(195,197,217,0.45);
    display: flex; align-items: center; justify-content: center;
    transition: background .15s;
  }
  .cp-sch-close:hover { background: rgba(183,196,255,0.15); color: #d4e4fa; }
  .cp-sch-body { padding: 1.25rem 1.5rem 1.5rem; display: flex; flex-direction: column; gap: 1.25rem; }

  /* Slot duration selector */
  .cp-slot-selector { display: flex; gap: .5rem; flex-wrap: wrap; }
  .cp-slot-btn {
    padding: .4375rem 1.125rem; border-radius: 999px; border: 1px solid rgba(183,196,255,0.14);
    background: transparent; cursor: pointer;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; font-weight: 700; color: rgba(195,197,217,0.45);
    transition: all .15s;
  }
  .cp-slot-btn:hover { border-color: rgba(183,196,255,0.28); color: rgba(195,197,217,0.70); }
  .cp-slot-active {
    background: rgba(0,219,233,0.12); border-color: rgba(0,219,233,0.40); color: #00dbe9;
  }

  /* Day pills row */
  .cp-day-pills { display: flex; gap: .375rem; flex-wrap: wrap; }
  .cp-day-pill {
    padding: .3125rem .75rem; border-radius: 999px; cursor: pointer;
    border: 1px solid rgba(183,196,255,0.14);
    background: transparent;
    font-family: var(--font-montserrat), sans-serif;
    font-size: .75rem; font-weight: 700; color: rgba(195,197,217,0.40);
    transition: all .15s;
  }
  .cp-day-pill:hover { border-color: rgba(183,196,255,0.28); }
  .cp-day-pill-on {
    background: rgba(0,219,233,0.12); border-color: rgba(0,219,233,0.40); color: #00dbe9;
  }

  /* Day time rows */
  .cp-day-rows { display: flex; flex-direction: column; gap: .375rem; }
  .cp-day-row {
    display: grid; grid-template-columns: 2.25rem 1fr 1fr; align-items: center; gap: .5rem;
    padding: .4375rem .75rem; border-radius: .625rem;
    background: rgba(39,54,71,0.20); border: 1px solid rgba(255,255,255,0.05);
  }
  .cp-day-row-label {
    font-family: var(--font-montserrat), sans-serif;
    font-weight: 700; font-size: .75rem; color: #b7c4ff;
  }
  .cp-day-select-group { display: flex; flex-direction: column; gap: 2px; }
  .cp-day-select-sublabel {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5rem; font-weight: 700; letter-spacing: .12em;
    text-transform: uppercase; color: rgba(195,197,217,0.30);
  }
  .cp-day-select {
    padding: .3125rem .4375rem; border-radius: .4375rem; box-sizing: border-box;
    background: rgba(39,54,71,0.40); border: 1px solid rgba(255,255,255,0.08);
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; color: #d4e4fa; outline: none; width: 100%;
    transition: border-color .15s;
  }
  .cp-day-select:focus { border-color: rgba(0,219,233,0.35); }

  /* Schedule save button */
  .cp-sch-footer {
    display: flex; align-items: center; gap: .75rem; flex-wrap: wrap;
    padding-top: .25rem;
  }
  .cp-sch-save-btn {
    display: inline-flex; align-items: center; gap: .375rem;
    padding: .625rem 1.375rem; border-radius: .75rem; border: none; cursor: pointer;
    font-family: var(--font-montserrat), sans-serif;
    font-weight: 700; font-size: .875rem; color: #051424;
    background: linear-gradient(135deg, #00dbe9 0%, #0052ff 100%);
    box-shadow: 0 3px 16px rgba(0,219,233,0.28);
    transition: opacity .2s;
  }
  .cp-sch-save-btn:hover:not(:disabled) { opacity: .88; }
  .cp-sch-save-btn:disabled { opacity: .50; cursor: not-allowed; }
  .cp-sch-cancel-btn {
    padding: .625rem .875rem; border-radius: .75rem; cursor: pointer;
    background: transparent; border: 1px solid rgba(183,196,255,0.15);
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .8125rem; font-weight: 600; color: rgba(195,197,217,0.45);
    transition: border-color .15s;
  }
  .cp-sch-cancel-btn:hover { border-color: rgba(183,196,255,0.28); color: rgba(195,197,217,0.70); }

  /* Operational stats */
  .cp-stats-grid {
    display: grid; grid-template-columns: repeat(3, 1fr); gap: .875rem;
  }
  @media (max-width: 540px) { .cp-stats-grid { grid-template-columns: 1fr; } }
  .cp-stat-card {
    background: rgba(18,33,49,0.40);
    backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
    border: 1px solid rgba(183,196,255,0.10);
    border-top: 1px solid rgba(183,196,255,0.18);
    border-radius: 1rem; padding: 1.125rem 1.25rem;
    display: flex; align-items: center; gap: .875rem;
  }
  .cp-stat-icon {
    width: 40px; height: 40px; border-radius: .75rem; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
  }
  .cp-stat-icon-teal { background: rgba(0,219,233,0.12); color: #00dbe9; }
  .cp-stat-icon-blue { background: rgba(0,82,255,0.15); color: #b7c4ff; }
  .cp-stat-icon-amber { background: rgba(245,158,11,0.12); color: #f59e0b; }
  .cp-stat-label {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5625rem; font-weight: 700; letter-spacing: .14em;
    text-transform: uppercase; color: rgba(195,197,217,0.40); margin: 0 0 .1875rem;
  }
  .cp-stat-value {
    font-family: var(--font-montserrat), sans-serif;
    font-weight: 800; font-size: 1.5rem; color: #d4e4fa; margin: 0; line-height: 1;
  }
  .cp-stat-sub {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6875rem; color: rgba(195,197,217,0.30); margin: .1875rem 0 0;
  }
`

export default function CourtsPanel({ courts: initial, clubId }: { courts: Court[]; clubId: string }) {
  const [courts, setCourts] = useState(initial)
  const [showCreate, setShowCreate] = useState(false)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ name: '', surface: 'cristal', pricePerHour: '', isIndoor: false })
  const [expandedCourtId, setExpandedCourtId] = useState<string | null>(null)
  const [savingSchedule, setSavingSchedule] = useState(false)
  const [editSchedules, setEditSchedules] = useState<Record<string, DaySchedule[]>>({})
  const [editingCourtId, setEditingCourtId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({ name: '', surface: 'cristal', pricePerHour: '', isIndoor: false })
  const [savingEdit, setSavingEdit] = useState(false)

  function setF(field: string) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm(prev => ({ ...prev, [field]: e.target.value }))
  }

  function getScheduleForCourt(court: Court): DaySchedule[] {
    if (editSchedules[court.id]) return editSchedules[court.id]
    return initDaySchedules(court.schedules)
  }

  function toggleExpand(court: Court) {
    if (expandedCourtId === court.id) {
      setExpandedCourtId(null)
    } else {
      setEditingCourtId(null)
      setExpandedCourtId(court.id)
      if (!editSchedules[court.id]) {
        setEditSchedules(prev => ({ ...prev, [court.id]: initDaySchedules(court.schedules) }))
      }
    }
  }

  function updateDaySchedule(courtId: string, dayIndex: number, patch: Partial<DaySchedule>) {
    setEditSchedules(prev => {
      const days = prev[courtId] ?? initDaySchedules(courts.find(c => c.id === courtId)?.schedules ?? [])
      const updated = days.map((d, i) => i === dayIndex ? { ...d, ...patch } : d)
      return { ...prev, [courtId]: updated }
    })
  }

  function setGlobalSlot(courtId: string, slot: number) {
    setEditSchedules(prev => {
      const days = prev[courtId] ?? initDaySchedules(courts.find(c => c.id === courtId)?.schedules ?? [])
      return { ...prev, [courtId]: days.map(d => ({ ...d, slotDuration: slot })) }
    })
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setCreating(true)
    const res = await fetch('/api/courts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, clubId, pricePerHour: Number(form.pricePerHour) }),
    })
    if (!res.ok) { toast.error('Error al crear la cancha'); setCreating(false); return }
    const { court } = await res.json()
    setCourts(prev => [...prev, { ...court, schedules: [], _count: { bookings: 0 } }])
    setForm({ name: '', surface: 'cristal', pricePerHour: '', isIndoor: false })
    setCreating(false)
    setShowCreate(false)
    toast.success('Cancha creada')
  }

  async function toggleActive(courtId: string, current: boolean) {
    const res = await fetch(`/api/courts/${courtId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !current }),
    })
    if (!res.ok) { toast.error('Error al actualizar'); return }
    setCourts(prev => prev.map(c => c.id === courtId ? { ...c, isActive: !current } : c))
  }

  function openEdit(court: Court) {
    setExpandedCourtId(null)
    setEditingCourtId(court.id)
    setEditForm({
      name: court.name,
      surface: court.surface,
      pricePerHour: String(Number(court.pricePerHour)),
      isIndoor: court.isIndoor,
    })
  }

  async function handleEditSave() {
    if (!editingCourtId) return
    setSavingEdit(true)
    const res = await fetch(`/api/courts/${editingCourtId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: editForm.name,
        surface: editForm.surface,
        pricePerHour: Number(editForm.pricePerHour),
        isIndoor: editForm.isIndoor,
      }),
    })
    if (!res.ok) { toast.error('Error al guardar'); setSavingEdit(false); return }
    const { court } = await res.json()
    setCourts(prev => prev.map(c => c.id === editingCourtId ? { ...c, ...court } : c))
    setEditingCourtId(null)
    setSavingEdit(false)
    toast.success('Cancha actualizada')
  }

  async function saveSchedules(courtId: string) {
    const days = editSchedules[courtId]
    if (!days) return
    const activeDays = days
      .map((d, i) => ({ ...d, dayOfWeek: i }))
      .filter(d => d.active)
      .map(({ dayOfWeek, openTime, closeTime, slotDuration }) => ({ dayOfWeek, openTime, closeTime, slotDuration }))

    if (activeDays.length === 0) {
      toast.error('Seleccioná al menos un día')
      return
    }

    setSavingSchedule(true)
    const res = await fetch(`/api/courts/${courtId}/schedules`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ schedules: activeDays }),
    })

    if (!res.ok) { toast.error('Error al guardar horarios'); setSavingSchedule(false); return }
    const { schedules } = await res.json()
    setCourts(prev => prev.map(c => c.id === courtId ? { ...c, schedules } : c))
    setExpandedCourtId(null)
    setSavingSchedule(false)
    toast.success('Horarios guardados')
  }

  /* Derived stats */
  const totalCourts = courts.length
  const activeCourts = courts.filter(c => c.isActive).length
  const totalBookings = courts.reduce((sum, c) => sum + c._count.bookings, 0)

  /* Expanded court data */
  const expandedCourt = expandedCourtId ? courts.find(c => c.id === expandedCourtId) : null
  const expandedSchedules = expandedCourt ? getScheduleForCourt(expandedCourt) : []
  const globalSlot = expandedSchedules.find(d => d.active)?.slotDuration ?? 90

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: cpCss }} />
      <div className="cp-panel">

        {/* Section header */}
        <div className="cp-section-header">
          <h3 className="cp-section-title">Gestión de Canchas</h3>
          <div className="cp-header-right">
            <button
              type="button"
              className="cp-add-btn"
              onClick={() => setShowCreate(v => !v)}
            >
              <Plus size={14} weight="bold" />
              Añadir Cancha
            </button>
          </div>
        </div>

        {/* Create form + grid: hidden when a panel is open */}
        {showCreate && !editingCourtId && !expandedCourtId && (
          <div className="cp-create-form">
            <p className="cp-form-title">Nueva cancha</p>
            <form onSubmit={handleCreate}>
              <div className="cp-form-grid">
                <div>
                  <label className="cp-form-label">Nombre</label>
                  <input
                    required className="cp-form-input"
                    value={form.name} onChange={setF('name')}
                    placeholder="Cancha 1"
                  />
                </div>
                <div>
                  <label className="cp-form-label">Precio por turno ($)</label>
                  <input
                    required type="number" className="cp-form-input"
                    value={form.pricePerHour} onChange={setF('pricePerHour')}
                    placeholder="8000"
                  />
                </div>
                <div>
                  <label className="cp-form-label">Superficie</label>
                  <select className="cp-form-input" value={form.surface} onChange={setF('surface')}>
                    <option value="cristal">Cristal</option>
                    <option value="moqueta">Moqueta</option>
                    <option value="cemento">Cemento</option>
                  </select>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: '.125rem' }}>
                  <label className="cp-form-checkbox-row">
                    <input
                      type="checkbox"
                      checked={form.isIndoor}
                      onChange={e => setForm(f => ({ ...f, isIndoor: e.target.checked }))}
                    />
                    Techada (interior)
                  </label>
                </div>
              </div>
              <div className="cp-form-actions">
                <button type="submit" disabled={creating} className="cp-form-submit">
                  {creating ? <TennisBallLoader variant="inline" label="Guardando…" /> : 'Crear cancha'}
                </button>
                <button type="button" className="cp-form-cancel" onClick={() => setShowCreate(false)}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Courts grid: hidden when a panel is open */}
        {!editingCourtId && !expandedCourtId && <div className="cp-courts-grid">
          {courts.map(court => {
            const isExpanded = expandedCourtId === court.id
            const grad = SURFACE_GRADIENT[court.surface] ?? SURFACE_GRADIENT.cemento
            return (
              <div
                key={court.id}
                className={`cp-court-card${court.isActive ? '' : ' cp-court-card-inactive'}`}
              >
                {/* Gradient header */}
                <div
                  className="cp-court-header"
                  style={{ background: grad }}
                >
                  <span className={`cp-status-badge ${court.isActive ? 'cp-status-active' : 'cp-status-inactive'}`}>
                    <span className="cp-status-dot" />
                    {court.isActive ? 'ACTIVA' : 'INACTIVA'}
                  </span>
                  <span className="cp-surface-badge">{SURFACE_SHORT[court.surface] ?? court.surface}</span>
                </div>

                {/* Body */}
                <div className="cp-court-body">
                  <div className="cp-court-top">
                    <div>
                      <h4 className="cp-court-name">{court.name}</h4>
                      <p className="cp-court-meta">
                        {court.isIndoor ? 'Interior' : 'Exterior'} · {SURFACE_FULL[court.surface] ?? court.surface}
                      </p>
                    </div>
                    <div className="cp-court-amenities">
                      <WifiHigh size={14} />
                      {court.isIndoor && <Lamp size={14} />}
                      {court.surface === 'cristal' && <Lightning size={14} />}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span className="cp-court-price">
                      ${Number(court.pricePerHour).toLocaleString('es-AR')}/turno
                    </span>
                    <span className="cp-court-bookings">
                      {court._count.bookings} reservas
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="cp-court-actions">
                    {court.isActive && (
                      <button
                        type="button"
                        className={`cp-btn-schedule${isExpanded ? ' cp-btn-schedule-active' : ''}`}
                        onClick={() => toggleExpand(court)}
                      >
                        <TennisBall size={13} />
                        {isExpanded ? 'Cerrar horarios' : 'Configurar Horarios'}
                        {!isExpanded && <CaretDown size={12} />}
                      </button>
                    )}
                    <div className="cp-btns-row">
                      <button
                        type="button"
                        className="cp-btn-ghost-sm"
                        onClick={() => openEdit(court)}
                      >
                        <PencilSimple size={12} /> Editar
                      </button>
                      {court.isActive ? (
                        <button
                          type="button"
                          className="cp-btn-ghost-sm cp-btn-ghost-danger"
                          onClick={() => toggleActive(court.id, court.isActive)}
                        >
                          <Prohibit size={12} /> Bloquear
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="cp-btn-ghost-sm cp-btn-ghost-teal"
                          onClick={() => toggleActive(court.id, court.isActive)}
                        >
                          <CheckCircle size={12} /> Activar
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}

          {/* Nueva Pista placeholder */}
          <div className="cp-new-card" onClick={() => setShowCreate(true)}>
            <div className="cp-new-card-icon">
              <Plus size={18} />
            </div>
            <p className="cp-new-card-label">Nueva Cancha</p>
            <p className="cp-new-card-sub">Configurar especificaciones</p>
          </div>
        </div>}

        {/* Edit panel */}
        {editingCourtId && (() => {
          const ec = courts.find(c => c.id === editingCourtId)
          if (!ec) return null
          return (
            <div className="cp-schedule-panel">
              <div className="cp-sch-header">
                <div>
                  <h4 className="cp-sch-title">Editar Cancha</h4>
                  <p className="cp-sch-subtitle">{ec.name}</p>
                </div>
                <button type="button" className="cp-sch-close" onClick={() => setEditingCourtId(null)}>
                  <X size={14} />
                </button>
              </div>
              <div className="cp-sch-body">
                <div className="cp-form-grid">
                  <div>
                    <label className="cp-form-label">Nombre</label>
                    <input
                      required
                      className="cp-form-input"
                      value={editForm.name}
                      onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="cp-form-label">Precio por turno ($)</label>
                    <input
                      required
                      type="number"
                      className="cp-form-input"
                      value={editForm.pricePerHour}
                      onChange={e => setEditForm(f => ({ ...f, pricePerHour: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="cp-form-label">Superficie</label>
                    <select
                      className="cp-form-input"
                      value={editForm.surface}
                      onChange={e => setEditForm(f => ({ ...f, surface: e.target.value }))}
                    >
                      <option value="cristal">Cristal</option>
                      <option value="moqueta">Moqueta</option>
                      <option value="cemento">Cemento</option>
                    </select>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: '.125rem' }}>
                    <label className="cp-form-checkbox-row">
                      <input
                        type="checkbox"
                        checked={editForm.isIndoor}
                        onChange={e => setEditForm(f => ({ ...f, isIndoor: e.target.checked }))}
                      />
                      Techada (interior)
                    </label>
                  </div>
                </div>
                <div className="cp-sch-footer">
                  <button
                    type="button"
                    className="cp-sch-save-btn"
                    disabled={savingEdit}
                    onClick={handleEditSave}
                  >
                    {savingEdit ? <TennisBallLoader variant="inline" label="Guardando…" /> : 'Guardar cambios'}
                  </button>
                  <button
                    type="button"
                    className="cp-sch-cancel-btn"
                    onClick={() => setEditingCourtId(null)}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          )
        })()}

        {/* Schedule config panel */}
        {expandedCourt && (
          <div className="cp-schedule-panel">
            <div className="cp-sch-header">
              <div>
                <h4 className="cp-sch-title">Configuración de Horarios</h4>
                <p className="cp-sch-subtitle">{expandedCourt.name}</p>
              </div>
              <button
                type="button"
                className="cp-sch-close"
                onClick={() => setExpandedCourtId(null)}
              >
                <X size={14} />
              </button>
            </div>

            <div className="cp-sch-body">

              {/* Slot duration global selector */}
              <div>
                <p style={{
                  fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
                  fontSize: '.5625rem', fontWeight: 700, letterSpacing: '.14em',
                  textTransform: 'uppercase', color: 'rgba(195,197,217,0.40)', marginBottom: '.625rem',
                }}>
                  Duración del turno
                </p>
                <div className="cp-slot-selector">
                  {SLOT_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      className={`cp-slot-btn${globalSlot === opt.value ? ' cp-slot-active' : ''}`}
                      onClick={() => setGlobalSlot(expandedCourt.id, opt.value)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Day toggle pills */}
              <div>
                <p style={{
                  fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
                  fontSize: '.5625rem', fontWeight: 700, letterSpacing: '.14em',
                  textTransform: 'uppercase', color: 'rgba(195,197,217,0.40)', marginBottom: '.625rem',
                }}>
                  Días disponibles
                </p>
                <div className="cp-day-pills">
                  {DAYS.map((day, di) => (
                    <button
                      key={di}
                      type="button"
                      className={`cp-day-pill${expandedSchedules[di]?.active ? ' cp-day-pill-on' : ''}`}
                      onClick={() => updateDaySchedule(expandedCourt.id, di, { active: !expandedSchedules[di].active })}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>

              {/* Active day rows with open/close time */}
              {expandedSchedules.some(d => d.active) && (
                <div>
                  <p style={{
                    fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
                    fontSize: '.5625rem', fontWeight: 700, letterSpacing: '.14em',
                    textTransform: 'uppercase', color: 'rgba(195,197,217,0.40)', marginBottom: '.625rem',
                  }}>
                    Horario por día
                  </p>
                  <div className="cp-day-rows">
                    {DAYS.map((day, di) => {
                      if (!expandedSchedules[di]?.active) return null
                      return (
                        <div key={di} className="cp-day-row">
                          <span className="cp-day-row-label">{day}</span>
                          <div className="cp-day-select-group">
                            <span className="cp-day-select-sublabel">Abre</span>
                            <select
                              className="cp-day-select"
                              value={expandedSchedules[di].openTime}
                              onChange={e => updateDaySchedule(expandedCourt.id, di, { openTime: e.target.value })}
                            >
                              {TIME_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                          </div>
                          <div className="cp-day-select-group">
                            <span className="cp-day-select-sublabel">Cierra</span>
                            <select
                              className="cp-day-select"
                              value={expandedSchedules[di].closeTime}
                              onChange={e => updateDaySchedule(expandedCourt.id, di, { closeTime: e.target.value })}
                            >
                              {TIME_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Footer */}
              <div className="cp-sch-footer">
                <button
                  type="button"
                  className="cp-sch-save-btn"
                  disabled={savingSchedule}
                  onClick={() => saveSchedules(expandedCourt.id)}
                >
                  {savingSchedule ? <TennisBallLoader variant="inline" label="Guardando…" /> : 'Guardar horarios'}
                </button>
                <button
                  type="button"
                  className="cp-sch-cancel-btn"
                  onClick={() => setExpandedCourtId(null)}
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Operational stats */}
        <div className="cp-stats-grid">
          <div className="cp-stat-card">
            <div className="cp-stat-icon cp-stat-icon-teal">
              <TennisBall size={20} />
            </div>
            <div>
              <p className="cp-stat-label">Canchas Totales</p>
              <p className="cp-stat-value">{totalCourts}</p>
              <p className="cp-stat-sub">canchas registradas</p>
            </div>
          </div>
          <div className="cp-stat-card">
            <div className="cp-stat-icon cp-stat-icon-blue">
              <CheckCircle size={20} />
            </div>
            <div>
              <p className="cp-stat-label">Operativas</p>
              <p className="cp-stat-value">{activeCourts}</p>
              <p className="cp-stat-sub">{totalCourts - activeCourts} fuera de servicio</p>
            </div>
          </div>
          <div className="cp-stat-card">
            <div className="cp-stat-icon cp-stat-icon-amber">
              <Lightning size={20} />
            </div>
            <div>
              <p className="cp-stat-label">Reservas Totales</p>
              <p className="cp-stat-value">{totalBookings}</p>
              <p className="cp-stat-sub">en todas las canchas</p>
            </div>
          </div>
        </div>

      </div>
    </>
  )
}
