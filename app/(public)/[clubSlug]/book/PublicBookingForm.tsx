'use client'

import { useState, useMemo, useCallback, useRef, useEffect } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
  CalendarBlank, CheckCircle, Warning, Check, Plus,
  CreditCard, Buildings, X, ArrowRight,
} from '@phosphor-icons/react'
import { PadelCourtIcon } from '@/components/ui/PadelCourtIcon'
import { TennisBallLoader } from '@/components/ui/TennisBallLoader'
import WeekSlotExplorer, { type DirectSlot } from './WeekSlotExplorer'

// ── Types ────────────────────────────────────────────────────────────────────
type TimeSlot = { start: string; end: string; available: boolean; price: number }

interface CourtWithAvailability {
  id: string
  name: string
  surface: string
  isIndoor: boolean
  firstAvailableTime: string | null
  hasAvailable: boolean
}

interface Props {
  clubSlug: string
  courtsWithAvailability: CourtWithAvailability[]
  slots: TimeSlot[]
  prefillName?: string
  prefillPhone?: string
  isStaff?: boolean
}

// ── CSS ──────────────────────────────────────────────────────────────────────
const css = `
  @keyframes pbf-fadein { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
  @keyframes pbf-modal-in { from{opacity:0;transform:scale(.96) translateY(16px)} to{opacity:1;transform:scale(1) translateY(0)} }
  @keyframes pbf-success-in { from{opacity:0;transform:scale(.94)} to{opacity:1;transform:scale(1)} }

  /* ── Canchas Disponibles ── */
  .ucv-section { animation:pbf-fadein .35s ease both; }
  .ucv-header { margin-bottom:3rem; }
  .ucv-headline {
    font-family:var(--font-montserrat),sans-serif;
    font-size:clamp(2.5rem,6vw,4rem); font-weight:800; letter-spacing:-.02em;
    color:#b7c4ff; margin:0 0 .5rem; line-height:1.1;
  }
  .ucv-subtitle {
    font-family:var(--font-montserrat),sans-serif; font-size:1.125rem;
    color:rgba(195,197,217,0.55); margin:0; max-width:600px;
  }

  /* Bento grid */
  .ucv-grid { display:grid; grid-template-columns:1fr; gap:1.5rem; }
  @media (min-width:768px) { .ucv-grid { grid-template-columns:repeat(12,1fr); } }
  .ucv-col-8 { grid-column:span 1; }
  @media (min-width:768px) { .ucv-col-8 { grid-column:span 8; } }
  .ucv-col-4 { grid-column:span 1; display:flex; flex-direction:column; gap:1.5rem; }
  @media (min-width:768px) { .ucv-col-4 { grid-column:span 4; } }
  .ucv-col-6 { grid-column:span 1; }
  @media (min-width:768px) { .ucv-col-6 { grid-column:span 6; } }

  /* Glass card base */
  .ucv-glass {
    background:rgba(18,33,49,0.40); backdrop-filter:blur(16px);
    border:1px solid rgba(183,196,255,0.15); border-radius:.75rem;
    transition:all .4s cubic-bezier(.4,0,.2,1);
  }
  .ucv-glass:hover {
    border-color:rgba(183,196,255,0.40);
    transform:translateY(-4px);
    box-shadow:0 0 25px rgba(0,82,255,0.15);
  }
  .ucv-glass-sel {
    border-color:rgba(0,190,240,0.55) !important;
    box-shadow:0 0 0 3px rgba(0,190,240,0.12), 0 0 25px rgba(0,82,255,0.20) !important;
  }

  /* Featured court card */
  .ucv-featured {
    position:relative; overflow:hidden; height:400px;
    display:flex; flex-direction:column; justify-content:space-between;
    padding:2rem; cursor:pointer;
  }
  .ucv-featured-bg {
    position:absolute; inset:0; z-index:0; opacity:.5;
    background-size:cover; background-position:center;
    transition:opacity .4s;
  }
  .ucv-featured:hover .ucv-featured-bg { opacity:.70; }
  .ucv-featured-grid {
    position:absolute; inset:0; z-index:0; pointer-events:none;
    background-image:
      linear-gradient(rgba(183,196,255,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(183,196,255,0.04) 1px, transparent 1px);
    background-size:40px 40px;
  }
  .ucv-featured-overlay {
    position:absolute; inset:0; z-index:1;
    background:linear-gradient(to top, rgba(5,20,36,0.85) 0%, rgba(5,20,36,0.20) 60%, transparent 100%);
  }
  .ucv-featured-top { position:relative; z-index:2; display:flex; justify-content:space-between; align-items:flex-start; }
  .ucv-featured-court-label { display:flex; align-items:center; gap:.5rem; }
  .ucv-featured-court-icon { color:#b7c4ff; font-size:1.25rem; }
  .ucv-featured-court-tag {
    font-family:var(--font-montserrat),sans-serif; font-size:.625rem; font-weight:700;
    letter-spacing:.16em; text-transform:uppercase; color:#b7c4ff;
  }
  .ucv-avail-badge {
    padding:.25rem .75rem; border-radius:999px;
    font-family:var(--font-montserrat),sans-serif; font-size:.5625rem; font-weight:700;
    letter-spacing:.14em; text-transform:uppercase;
    border:1px solid;
  }
  .ucv-avail-now { background:rgba(0,219,233,0.20); color:#00dbe9; border-color:rgba(0,219,233,0.30); box-shadow:0 0 12px rgba(0,219,233,0.40); }
  .ucv-avail-none { background:rgba(200,40,40,0.18); color:#ff8080; border-color:rgba(200,40,40,0.25); }

  .ucv-featured-bottom { position:relative; z-index:2; }
  .ucv-featured-name {
    font-family:var(--font-montserrat),sans-serif; font-size:clamp(1.5rem,3vw,2.5rem);
    font-weight:700; color:#d4e4fa; letter-spacing:-.01em; margin:0 0 1.25rem;
  }
  .ucv-featured-label {
    display:flex; align-items:center; gap:.5rem;
    font-family:var(--font-montserrat),sans-serif; font-size:.625rem; font-weight:700;
    letter-spacing:.14em; text-transform:uppercase; color:rgba(195,197,217,0.50); margin-bottom:.625rem;
  }
  .ucv-featured-label-time { color:#d4e4fa; font-size:.8125rem; }
  .ucv-featured-btns { display:flex; flex-wrap:wrap; gap:.75rem; }
  .ucv-btn-primary {
    background:#b7c4ff; color:#002682; padding:.75rem 2rem; border-radius:.5rem;
    font-family:var(--font-montserrat),sans-serif; font-size:1rem; font-weight:700;
    border:none; cursor:pointer; transition:transform .15s, opacity .15s;
    box-shadow:0 0 15px rgba(0,82,255,0.30);
  }
  .ucv-btn-primary:hover { transform:scale(1.05); }
  .ucv-btn-secondary {
    background:rgba(5,20,36,0.60); backdrop-filter:blur(8px);
    border:1px solid rgba(183,196,255,0.30); color:#d4e4fa;
    padding:.75rem 1.5rem; border-radius:.5rem;
    font-family:var(--font-montserrat),sans-serif; font-size:1rem;
    cursor:pointer; transition:background .15s;
  }
  .ucv-btn-secondary:hover { background:rgba(39,54,71,0.70); }

  /* Mini court card */
  .ucv-mini {
    flex:1; padding:1.5rem; cursor:pointer;
    display:flex; flex-direction:column; justify-content:space-between; gap:1rem;
  }
  .ucv-mini-top { display:flex; justify-content:space-between; align-items:center; }
  .ucv-mini-left { display:flex; align-items:flex-start; gap:.75rem; }
  .ucv-mini-icon {
    width:40px; height:40px; border-radius:.5rem;
    background:rgba(183,196,255,0.10); display:flex; align-items:center; justify-content:center;
    font-size:1.25rem; color:#b7c4ff; border:1px solid rgba(183,196,255,0.15); flex-shrink:0;
    margin-top:.125rem;
  }
  .ucv-mini-name { font-family:var(--font-montserrat),sans-serif; font-size:1.25rem; font-weight:600; color:#d4e4fa; display:block; }
  .ucv-mini-sub { font-family:var(--font-montserrat),sans-serif; font-size:.5rem; font-weight:600; letter-spacing:.09em; text-transform:uppercase; color:rgba(195,197,217,.35); margin-top:.2rem; }
  .ucv-mini-dot { width:12px; height:12px; border-radius:50%; flex-shrink:0; }
  .ucv-mini-dot-avail { background:#00dbe9; box-shadow:0 0 8px rgba(0,219,233,0.60); }
  .ucv-mini-dot-busy { background:rgba(195,197,217,0.25); }
  .ucv-mini-bottom {}
  .ucv-mini-label {
    display:flex; justify-content:space-between; align-items:center;
    font-family:var(--font-montserrat),sans-serif; font-size:.5625rem; font-weight:700;
    letter-spacing:.14em; text-transform:uppercase; color:rgba(195,197,217,0.45); margin-bottom:.5rem;
  }
  .ucv-mini-time { color:#d4e4fa; }
  .ucv-mini-bar { width:100%; background:rgba(18,33,49,0.80); height:3px; border-radius:999px; overflow:hidden; }
  .ucv-mini-bar-fill { background:#b7c4ff; height:100%; border-radius:999px; }
  .ucv-mini-book-btn {
    width:100%; margin-top:.5rem; padding:.4375rem .75rem; border-radius:.5rem;
    background:rgba(183,196,255,.10); border:1px solid rgba(183,196,255,.18);
    color:#b7c4ff; font-family:var(--font-montserrat),sans-serif;
    font-size:.5625rem; font-weight:700; letter-spacing:.10em; text-transform:uppercase;
    cursor:pointer; transition:all .12s;
  }
  .ucv-mini-book-btn:hover { background:rgba(183,196,255,.20); border-color:rgba(183,196,255,.35); }
  .ucv-mini-week-btn {
    width:100%; margin-top:.375rem; padding:.375rem .75rem; border-radius:.5rem;
    background:none; border:1px solid rgba(183,196,255,.14);
    color:rgba(195,197,217,.55); font-family:var(--font-montserrat),sans-serif;
    font-size:.5rem; font-weight:700; letter-spacing:.08em; text-transform:uppercase;
    cursor:pointer; transition:all .12s;
  }
  .ucv-mini-week-btn:hover { border-color:rgba(183,196,255,.32); color:#d4e4fa; }
  .ucv-mini-slots { display:flex; gap:.375rem; overflow-x:auto; padding-bottom:.25rem; }
  .ucv-slot-chip {
    padding:.3rem .75rem; border-radius:.375rem; flex-shrink:0;
    font-family:var(--font-montserrat),sans-serif; font-size:.625rem; font-weight:700;
    letter-spacing:.08em; border:1px solid;
  }
  .ucv-chip-free { background:rgba(18,33,49,0.60); border-color:rgba(67,70,86,0.20); color:rgba(195,197,217,0.55); }
  .ucv-chip-next { background:rgba(183,196,255,0.20); border-color:rgba(183,196,255,0.40); color:#b7c4ff; }

  /* Horizontal court card */
  .ucv-horiz {
    padding:1.5rem; display:flex; align-items:center; justify-content:space-between;
    cursor:pointer;
  }
  .ucv-horiz-left { display:flex; align-items:center; gap:1.5rem; }
  .ucv-horiz-icon {
    width:64px; height:64px; border-radius:.75rem; flex-shrink:0;
    background:rgba(18,33,49,0.80); border:1px solid rgba(183,196,255,0.10);
    display:flex; align-items:center; justify-content:center; font-size:2rem; color:#b7c4ff;
    transition:border-color .2s;
  }
  .ucv-horiz:hover .ucv-horiz-icon { border-color:rgba(183,196,255,0.40); }
  .ucv-horiz-name { font-family:var(--font-montserrat),sans-serif; font-size:1.25rem; font-weight:600; color:#d4e4fa; margin:0 0 .2rem; }
  .ucv-horiz-sub { font-family:var(--font-montserrat),sans-serif; font-size:1rem; color:rgba(195,197,217,0.50); margin:0; }
  .ucv-horiz-btn {
    width:44px; height:44px; border-radius:.5rem; flex-shrink:0;
    border:1px solid rgba(183,196,255,0.30); background:none;
    color:#b7c4ff; font-size:1.25rem; cursor:pointer;
    display:flex; align-items:center; justify-content:center;
    transition:background .15s, color .15s;
  }
  .ucv-horiz-btn:hover { background:#b7c4ff; color:#002682; }

  /* Divider between bento and slots */
  .ucv-divider {
    margin:3rem 0 2.5rem; display:flex; align-items:center; gap:1.25rem;
  }
  .ucv-divider-line { flex:1; height:1px; background:rgba(67,70,86,0.12); }
  .ucv-divider-label {
    font-family:var(--font-montserrat),sans-serif; font-size:.5625rem; font-weight:700;
    letter-spacing:.18em; text-transform:uppercase; color:rgba(195,197,217,0.30);
    white-space:nowrap;
  }

  /* CTA para revelar el explorador semanal */
  .ucv-week-cta-wrap { display:flex; justify-content:center; margin:3rem 0; }
  .ucv-week-cta {
    padding:1rem 2rem; border-radius:.75rem;
    background:rgba(18,33,49,0.55); border:1.5px dashed rgba(183,196,255,0.25);
    color:#b7c4ff; font-family:var(--font-montserrat),sans-serif;
    font-size:.9375rem; font-weight:700; cursor:pointer; transition:all .15s;
  }
  .ucv-week-cta:hover { border-color:rgba(183,196,255,0.45); background:rgba(39,54,71,0.60); }

  /* Slots section */
  .ucv-slots-header { margin-bottom:1.5rem; }
  .ucv-slots-title {
    font-family:var(--font-montserrat),sans-serif; font-size:1.5rem; font-weight:800;
    color:#d4e4fa; margin:0 0 .375rem; letter-spacing:-.02em;
  }
  .ucv-slots-sub { font-family:var(--font-montserrat),sans-serif; font-size:.875rem; color:rgba(195,197,217,0.45); margin:0; }

  /* Slot grid */
  .pbf-results-row { display:flex; align-items:center; justify-content:space-between; margin-bottom:1.25rem; flex-wrap:wrap; gap:.5rem; }
  .pbf-results-text { font-family:var(--font-montserrat),sans-serif; font-size:.875rem; color:rgba(195,197,217,.50); }
  .pbf-results-count { color:#b7c4ff; font-weight:700; }
  .pbf-view-toggle { display:flex; gap:.375rem; background:rgba(18,33,49,.55); padding:.25rem; border-radius:.5rem; border:1px solid rgba(67,70,86,.08); }
  .pbf-view-btn { padding:.3rem .625rem; border-radius:.375rem; background:none; border:none; cursor:pointer; font-size:1rem; transition:background .12s; }
  .pbf-view-on { background:rgba(183,196,255,.18); }
  .pbf-view-off { opacity:.35; }

  .pbf-slot-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:1rem; }
  @media (max-width:640px) { .pbf-slot-grid { grid-template-columns:repeat(2,1fr); } }
  @media (max-width:390px) { .pbf-slot-grid { grid-template-columns:1fr; } }

  .pbf-slot { position:relative; border-radius:1.125rem; padding:1.25rem; border:1px solid; transition:all .18s; display:flex; flex-direction:column; gap:.875rem; overflow:hidden; }
  .pbf-slot-free { background:rgba(18,33,49,.60); border-color:rgba(67,70,86,.10); cursor:pointer; }
  .pbf-slot-free:hover { border-color:rgba(183,196,255,.28); background:rgba(22,40,60,.70); }
  .pbf-slot-popular { background:linear-gradient(135deg,rgba(0,30,80,.70),rgba(0,80,160,.45)); border-color:rgba(0,100,220,.35); cursor:pointer; }
  .pbf-slot-popular:hover { border-color:rgba(0,150,240,.55); }
  .pbf-slot-selected { background:linear-gradient(135deg,rgba(0,64,160,.65),rgba(0,180,240,.40)); border-color:rgba(0,190,240,.60); box-shadow:0 0 0 3px rgba(0,190,240,.15); cursor:pointer; }
  .pbf-slot-busy { background:rgba(12,22,36,.35); border-color:rgba(67,70,86,.06); cursor:not-allowed; opacity:.45; }
  .pbf-glow { position:absolute; inset:0; border-radius:inherit; pointer-events:none; background:radial-gradient(circle at 50% 0%,rgba(0,180,230,.12),transparent 65%); }

  .pbf-badge { display:inline-flex; align-items:center; gap:.3rem; padding:.2rem .625rem; border-radius:999px; font-family:var(--font-montserrat),sans-serif; font-size:.5625rem; font-weight:700; letter-spacing:.12em; text-transform:uppercase; width:fit-content; }
  .pbf-badge-free { background:rgba(0,220,200,.18); color:#00dbe9; border:1px solid rgba(0,220,200,.28); }
  .pbf-badge-popular { background:linear-gradient(90deg,rgba(120,80,255,.35),rgba(0,100,220,.35)); color:#a8c0ff; border:1px solid rgba(100,130,255,.35); }
  .pbf-badge-busy { background:rgba(200,40,40,.18); color:#ff8080; border:1px solid rgba(200,40,40,.25); }
  .pbf-badge-dot { width:5px; height:5px; border-radius:50%; background:currentColor; flex-shrink:0; }

  .pbf-time { font-family:var(--font-montserrat),sans-serif; font-size:1.375rem; font-weight:800; color:#d4e4fa; letter-spacing:-.02em; line-height:1; }
  .pbf-time-range { font-size:.875rem; font-weight:500; color:rgba(195,197,217,.55); margin-top:.25rem; }
  .pbf-price { font-family:var(--font-montserrat),sans-serif; font-size:1.125rem; font-weight:700; color:#b7c4ff; }
  .pbf-price-dur { font-size:.75rem; font-weight:500; color:rgba(195,197,217,.40); margin-left:.25rem; }

  .pbf-cta { width:100%; padding:.625rem; border-radius:.75rem; font-family:var(--font-montserrat),sans-serif; font-size:.8125rem; font-weight:700; cursor:pointer; border:none; transition:all .15s; }
  .pbf-cta-free { background:linear-gradient(135deg,#0064c8,#0098d8); color:#fff; }
  .pbf-cta-free:hover { opacity:.88; }
  .pbf-cta-sel { background:linear-gradient(135deg,#00b4e6,#00dbe9); color:#002682; }
  .pbf-cta-busy { background:rgba(39,54,71,.45); color:rgba(195,197,217,.25); cursor:not-allowed; }

  .pbf-empty { grid-column:1/-1; padding:4rem; text-align:center; background:rgba(18,33,49,.40); border-radius:1.25rem; border:1px dashed rgba(183,196,255,.10); }
  .pbf-empty-icon { font-size:2.5rem; margin-bottom:1rem; }
  .pbf-empty-title { font-family:var(--font-montserrat),sans-serif; font-size:1.25rem; font-weight:700; color:#d4e4fa; margin:0 0 .5rem; }
  .pbf-empty-desc { font-family:var(--font-montserrat),sans-serif; font-size:.875rem; color:rgba(195,197,217,.40); margin:0; }

  /* ── Sticky Filter Bar ── */
  .sfb-wrap {
    position:fixed; bottom:2.5rem; left:50%; transform:translateX(-50%);
    z-index:50; width:100%; max-width:42rem; padding:0 1.25rem;
    pointer-events:none;
  }
  .sfb-inner {
    background:rgba(18,33,49,0.60); backdrop-filter:blur(20px);
    -webkit-backdrop-filter:blur(20px);
    border:1px solid rgba(67,70,86,0.10); border-radius:1.25rem;
    padding:1rem 1.25rem; box-shadow:0 8px 32px rgba(0,0,0,0.50);
    display:flex; align-items:center; justify-content:space-between; gap:1rem;
    pointer-events:all;
  }
  .sfb-tabs { display:flex; gap:.25rem; background:rgba(5,15,30,0.60); padding:.25rem; border-radius:.875rem; }
  .sfb-tab {
    padding:.5rem 1.5rem; border-radius:.625rem; border:none; cursor:pointer;
    font-family:var(--font-montserrat),sans-serif; font-size:.625rem; font-weight:700;
    letter-spacing:.14em; text-transform:uppercase; transition:all .15s;
  }
  .sfb-tab-active { background:#0052ff; color:#fff; box-shadow:0 0 15px rgba(0,82,255,0.30); }
  .sfb-tab-inactive { background:none; color:rgba(195,197,217,0.45); }
  .sfb-tab-inactive:hover { color:#d4e4fa; }
  .sfb-sep { width:1px; height:2rem; background:rgba(67,70,86,0.20); flex-shrink:0; }
  .sfb-right { display:flex; align-items:center; gap:.75rem; }
  .sfb-filter-info { display:flex; flex-direction:column; align-items:flex-end; gap:.125rem; }
  .sfb-filter-tag { font-family:var(--font-montserrat),sans-serif; font-size:.5rem; font-weight:700; letter-spacing:.18em; text-transform:uppercase; color:#00dbe9; }
  .sfb-filter-val { font-family:var(--font-montserrat),sans-serif; font-size:.9375rem; font-weight:700; color:#b7c4ff; }
  .sfb-tune-btn {
    width:40px; height:40px; border-radius:50%; background:rgba(39,54,71,0.60);
    border:1px solid rgba(67,70,86,0.15); color:rgba(195,197,217,0.55);
    cursor:pointer; display:flex; align-items:center; justify-content:center;
    font-size:1.125rem; transition:all .15s;
  }
  .sfb-tune-btn:hover { background:rgba(183,196,255,0.15); color:#b7c4ff; }

  /* ── Modal ── */
  .pbf-overlay { position:fixed; inset:0; z-index:80; background:rgba(5,20,36,.80); backdrop-filter:blur(8px); display:flex; align-items:center; justify-content:center; padding:1.25rem; }
  .pbf-modal { width:100%; max-width:480px; max-height:calc(100dvh - 2.5rem); background:rgba(12,24,42,.96); border:1px solid rgba(67,70,86,.12); border-radius:1.5rem; animation:pbf-modal-in .22s ease both; overflow:hidden; display:flex; flex-direction:column; }
  @media (max-width:640px) {
    .pbf-overlay { align-items:flex-end; padding: 0 0 calc(4.75rem + env(safe-area-inset-bottom)); }
    .pbf-modal { border-radius:1.5rem 1.5rem 0 0; max-width:100%; max-height:calc(88dvh - env(safe-area-inset-bottom)); }
  }
  .pbf-mhead { padding:.75rem .875rem 0; display:flex; align-items:flex-start; justify-content:space-between; gap:1rem; flex-shrink:0; }
  .pbf-mtag { font-family:var(--font-montserrat),sans-serif; font-size:.5625rem; font-weight:700; letter-spacing:.16em; text-transform:uppercase; color:rgba(195,197,217,.45); margin:0 0 .15rem; }
  .pbf-mcourtname { font-family:var(--font-montserrat),sans-serif; font-size:.9375rem; font-weight:700; color:#d4e4fa; margin:0 0 .05rem; }
  .pbf-mcourttype { font-family:var(--font-montserrat),sans-serif; font-size:.5rem; font-weight:700; letter-spacing:.12em; text-transform:uppercase; color:rgba(195,197,217,.40); margin:0 0 .2rem; }
  .pbf-mtime { font-family:var(--font-montserrat),sans-serif; font-size:1.125rem; font-weight:800; color:#b7c4ff; margin:0 0 .1rem; }
  .pbf-mprice { font-family:var(--font-montserrat),sans-serif; font-size:.75rem; font-weight:600; color:rgba(195,197,217,.55); margin:0; }
  .pbf-mclose { width:28px; height:28px; border-radius:50%; background:rgba(39,54,71,.60); border:1px solid rgba(67,70,86,.12); color:#d4e4fa; font-size:1rem; cursor:pointer; display:flex; align-items:center; justify-content:center; flex-shrink:0; transition:background .12s; line-height:1; }
  .pbf-mclose:hover { background:rgba(60,70,90,.80); }
  .pbf-mdivider { height:1px; background:rgba(67,70,86,.10); margin:.4rem 0; flex-shrink:0; }
  .pbf-mbody { padding:0 1rem; overflow:hidden; flex:1; }

  /* Locked player card */
  .pbf-player-card { display:flex; align-items:center; gap:.625rem; background:rgba(0,82,255,.08); border:1px solid rgba(0,82,255,.18); border-radius:.875rem; padding:.5rem .75rem; margin-bottom:.625rem; }
  .pbf-player-avatar { width:2rem; height:2rem; border-radius:9999px; background:rgba(0,82,255,.20); border:1px solid rgba(183,196,255,.20); display:flex; align-items:center; justify-content:center; flex-shrink:0; font-family:var(--font-montserrat),sans-serif; font-size:.5625rem; font-weight:800; color:#b7c4ff; }
  .pbf-player-info { flex:1; min-width:0; }
  .pbf-player-name { font-family:var(--font-montserrat),sans-serif; font-size:.875rem; font-weight:700; color:#d4e4fa; margin:0 0 .1rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .pbf-player-phone { font-family:var(--font-montserrat),sans-serif; font-size:.75rem; color:rgba(195,197,217,.55); margin:0; }
  .pbf-lock-icon { flex-shrink:0; color:rgba(183,196,255,.35); }

  /* Editable fields (unauthenticated fallback) */
  .pbf-field { margin-bottom:.75rem; }
  .pbf-label { display:block; font-family:var(--font-montserrat),sans-serif; font-size:.625rem; font-weight:700; letter-spacing:.12em; text-transform:uppercase; color:rgba(195,197,217,.45); margin-bottom:.375rem; }
  .pbf-input { width:100%; box-sizing:border-box; background:rgba(39,54,71,.65); border:1px solid rgba(67,70,86,.10); border-radius:.875rem; padding:.75rem 1rem; font-size:.9375rem; font-weight:600; color:#d4e4fa; font-family:var(--font-montserrat),sans-serif; outline:none; transition:border-color .15s; }
  .pbf-input::placeholder { color:rgba(195,197,217,.30); font-weight:500; }
  .pbf-input:focus { border-color:rgba(183,196,255,.35); }

  .pbf-addon { display:flex; align-items:center; justify-content:space-between; padding:.4rem .75rem; border-radius:.875rem; background:rgba(39,54,71,.40); border:1px solid rgba(67,70,86,.08); margin-bottom:.375rem; }
  .pbf-addon-info { display:flex; flex-direction:column; gap:.075rem; }
  .pbf-addon-name { font-family:var(--font-montserrat),sans-serif; font-size:.875rem; font-weight:600; color:#d4e4fa; }
  .pbf-addon-price { font-family:var(--font-montserrat),sans-serif; font-size:.75rem; color:rgba(195,197,217,.45); }
  .pbf-addon-ctrl { display:flex; align-items:center; gap:.75rem; }
  .pbf-qty-btn { width:28px; height:28px; border-radius:50%; border:1px solid rgba(183,196,255,.25); background:rgba(39,54,71,.60); color:#b7c4ff; font-size:1rem; font-weight:700; cursor:pointer; display:flex; align-items:center; justify-content:center; transition:all .12s; line-height:1; }
  .pbf-qty-btn:hover:not(:disabled) { background:rgba(183,196,255,.20); }
  .pbf-qty-btn:disabled { opacity:.25; cursor:not-allowed; }
  .pbf-qty-val { font-family:var(--font-montserrat),sans-serif; font-size:.9375rem; font-weight:700; color:#d4e4fa; min-width:1.5rem; text-align:center; }
  .pbf-chk-btn { width:28px; height:28px; border-radius:50%; border:1px solid; cursor:pointer; display:flex; align-items:center; justify-content:center; transition:all .12s; line-height:1; font-size:.875rem; }
  .pbf-chk-on { background:linear-gradient(135deg,#0064c8,#00b4e6); border-color:transparent; color:#fff; }
  .pbf-chk-off { background:rgba(39,54,71,.60); border-color:rgba(67,70,86,.15); color:rgba(195,197,217,.35); }

  .pbf-pay-row { display:grid; grid-template-columns:1fr 1fr; gap:.375rem; }
  .pbf-pay-btn { padding:.4rem; border-radius:.875rem; border:1px solid; cursor:pointer; font-family:var(--font-montserrat),sans-serif; font-size:.75rem; font-weight:700; text-align:center; transition:all .15s; }
  .pbf-pay-on { background:linear-gradient(135deg,rgba(0,64,128,.55),rgba(0,160,220,.30)); border-color:rgba(0,190,240,.45); color:#00dbe9; }
  .pbf-pay-off { background:rgba(18,33,49,.50); border-color:rgba(67,70,86,.10); color:rgba(195,197,217,.45); }
  .pbf-pay-icon { font-size:1rem; margin-bottom:.15rem; display:block; }

  .pbf-sum { background:rgba(5,15,30,.60); border-radius:1rem; border:1px solid rgba(67,70,86,.08); padding:.5rem .875rem; margin-bottom:.75rem; }
  .pbf-sum-row { display:flex; justify-content:space-between; align-items:center; padding:.25rem 0; }
  .pbf-sum-lbl { font-family:var(--font-montserrat),sans-serif; font-size:.8125rem; color:rgba(195,197,217,.50); }
  .pbf-sum-val { font-family:var(--font-montserrat),sans-serif; font-size:.8125rem; font-weight:600; color:#d4e4fa; }
  .pbf-sum-sep { height:1px; background:rgba(67,70,86,.10); margin:.375rem 0; }
  .pbf-sum-total-lbl { font-family:var(--font-montserrat),sans-serif; font-size:.9375rem; font-weight:700; color:#d4e4fa; }
  .pbf-sum-total-val { font-family:var(--font-montserrat),sans-serif; font-size:1.25rem; font-weight:800; color:#b7c4ff; }

  .pbf-confirm { width:100%; padding:.625rem; border-radius:1rem; border:none; background:linear-gradient(135deg,#0064c8 0%,#00b4e6 50%,#00dbe9 100%); color:#fff; font-family:var(--font-montserrat),sans-serif; font-size:.9375rem; font-weight:700; letter-spacing:.02em; cursor:pointer; transition:opacity .15s; margin-bottom:.75rem; }
  .pbf-confirm:hover:not(:disabled) { opacity:.88; }
  .pbf-confirm:disabled { opacity:.40; cursor:not-allowed; }

  .pbf-err { background:rgba(200,40,40,.18); border:1px solid rgba(200,40,40,.30); border-radius:.875rem; padding:.875rem 1rem; margin-bottom:1rem; font-family:var(--font-montserrat),sans-serif; font-size:.875rem; color:#ff8080; display:flex; align-items:center; gap:.5rem; }

  /* Success */
  .pbf-success { min-height:60vh; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:3rem 1rem; animation:pbf-success-in .35s ease both; }
  .pbf-success-icon { width:80px; height:80px; border-radius:50%; margin:0 auto 1.5rem; background:linear-gradient(135deg,rgba(0,64,128,.60),rgba(0,180,240,.40)); border:1px solid rgba(0,180,240,.35); display:flex; align-items:center; justify-content:center; font-size:2.25rem; box-shadow:0 0 0 12px rgba(0,180,240,.08); }
  .pbf-success-tag { font-family:var(--font-montserrat),sans-serif; font-size:.625rem; font-weight:700; letter-spacing:.18em; text-transform:uppercase; color:rgba(195,197,217,.45); margin-bottom:.5rem; }
  .pbf-success-title { font-family:var(--font-montserrat),sans-serif; font-size:2rem; font-weight:800; color:#d4e4fa; margin:0 0 .75rem; }
  .pbf-success-ref { display:inline-flex; align-items:center; gap:.5rem; padding:.375rem .875rem; border-radius:999px; background:rgba(183,196,255,.12); border:1px solid rgba(183,196,255,.20); font-family:var(--font-montserrat),sans-serif; font-size:.875rem; font-weight:700; color:#b7c4ff; margin-bottom:1.5rem; letter-spacing:.06em; }
  .pbf-success-desc { font-family:var(--font-montserrat),sans-serif; font-size:1rem; color:rgba(195,197,217,.55); max-width:340px; margin:0 0 2rem; }
  .pbf-success-actions { display:flex; flex-wrap:wrap; gap:.75rem; justify-content:center; }
  .pbf-success-cta { display:inline-flex; padding:.875rem 2rem; border-radius:.875rem; background:linear-gradient(135deg,rgba(0,64,128,.55),rgba(0,160,220,.35)); border:1px solid rgba(0,190,240,.40); color:#00dbe9; font-family:var(--font-montserrat),sans-serif; font-weight:700; font-size:.9375rem; text-decoration:none; cursor:pointer; transition:border-color .15s; }
  .pbf-success-cta:hover { border-color:rgba(0,220,240,.60); }
  .pbf-success-cta-ghost { display:inline-flex; padding:.875rem 2rem; border-radius:.875rem; background:transparent; border:1px solid rgba(183,196,255,.20); color:#b7c4ff; font-family:var(--font-montserrat),sans-serif; font-weight:700; font-size:.9375rem; text-decoration:none; cursor:pointer; transition:border-color .15s; }
  .pbf-success-cta-ghost:hover { border-color:rgba(183,196,255,.40); }

  /* bottom spacing for filter bar */
  .ucv-bottom-pad { padding-bottom:7rem; }

  /* Date nav (Hoy / Mañana) */
  .dnav-wrap { display:flex; gap:.375rem; margin-top:2rem; margin-bottom:0; background:rgba(5,15,30,.55); padding:.3rem; border-radius:.875rem; border:1px solid rgba(67,70,86,.08); width:fit-content; }
  .dnav-btn { padding:.5rem 1.25rem; border-radius:.625rem; border:none; cursor:pointer; font-family:var(--font-montserrat),sans-serif; font-size:.625rem; font-weight:700; letter-spacing:.14em; text-transform:uppercase; transition:all .15s; }
  .dnav-active { background:#0052ff; color:#fff; box-shadow:0 0 15px rgba(0,82,255,.28); }
  .dnav-inactive { background:none; color:rgba(195,197,217,.45); }
  .dnav-inactive:hover { color:#d4e4fa; }

  /* Week confirm in sticky bar */
  .sfb-week-sel-info { display:flex; flex-direction:column; gap:.125rem; flex:1; min-width:0; overflow:hidden; }
  .sfb-week-sel-val { font-family:var(--font-montserrat),sans-serif; font-size:.875rem; font-weight:700; color:#d4e4fa; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .sfb-confirm-btn { padding:.625rem 1.125rem; border-radius:.875rem; border:none; cursor:pointer; background:linear-gradient(135deg,#0064c8,#00b4e6); color:#fff; font-family:var(--font-montserrat),sans-serif; font-size:.8125rem; font-weight:700; white-space:nowrap; flex-shrink:0; transition:opacity .15s; }
  .sfb-confirm-btn:hover { opacity:.88; }

  /* List view */
  .pbf-slot-list { display:flex; flex-direction:column; gap:.5rem; }
  .pbf-list-row {
    display:flex; align-items:center; justify-content:space-between;
    padding:.875rem 1.25rem; border-radius:.875rem; border:1px solid;
    cursor:pointer; transition:all .15s; gap:1rem;
  }
  .pbf-list-row-free { background:rgba(18,33,49,.60); border-color:rgba(67,70,86,.10); }
  .pbf-list-row-free:hover { border-color:rgba(183,196,255,.28); background:rgba(22,40,60,.70); }
  .pbf-list-row-popular { background:linear-gradient(135deg,rgba(0,30,80,.70),rgba(0,80,160,.45)); border-color:rgba(0,100,220,.35); }
  .pbf-list-row-sel { background:linear-gradient(135deg,rgba(0,64,160,.65),rgba(0,180,240,.40)); border-color:rgba(0,190,240,.60); box-shadow:0 0 0 3px rgba(0,190,240,.15); }
  .pbf-list-time { font-family:var(--font-montserrat),sans-serif; font-size:1.125rem; font-weight:800; color:#d4e4fa; letter-spacing:-.01em; min-width:3.5rem; }
  .pbf-list-range { font-family:var(--font-montserrat),sans-serif; font-size:.8125rem; color:rgba(195,197,217,.50); flex:1; }
  .pbf-list-price { font-family:var(--font-montserrat),sans-serif; font-size:1rem; font-weight:700; color:#b7c4ff; white-space:nowrap; }
  .pbf-list-btn {
    padding:.5rem 1.25rem; border-radius:.625rem; border:none; cursor:pointer;
    font-family:var(--font-montserrat),sans-serif; font-size:.8125rem; font-weight:700;
    background:linear-gradient(135deg,#0064c8,#0098d8); color:#fff;
    transition:opacity .15s; white-space:nowrap; flex-shrink:0;
  }
  .pbf-list-btn:hover { opacity:.88; }
  .pbf-list-btn-sel { background:linear-gradient(135deg,#00b4e6,#00dbe9); color:#002682; }
  .pbf-list-popular-dot { width:6px; height:6px; border-radius:50%; background:#a8c0ff; flex-shrink:0; }
`

// ── Helpers ──────────────────────────────────────────────────────────────────
function isPopularHour(start: string) {
  const h = parseInt(start.split(':')[0], 10)
  return h >= 10 && h < 12
}

function computeDurMin(start: string, end: string) {
  const [sh, sm] = start.split(':').map(Number)
  const [eh, em] = end.split(':').map(Number)
  return (eh * 60 + em) - (sh * 60 + sm)
}

function fmt(t: string) { return t.slice(0, 5) }

function fmtARS(n: number) { return `$${n.toLocaleString('es-AR')}` }

function getToday() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date())
}
function getTomorrow() {
  const d = new Date(); d.setDate(d.getDate() + 1)
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(d)
}

const SURFACE_GRAD: Record<string, string> = {
  cristal: 'linear-gradient(135deg,#001e4a 0%,#003872 40%,#004d8a 100%)',
  moqueta: 'linear-gradient(135deg,#1a0035 0%,#2d0057 40%,#420082 100%)',
  cemento: 'linear-gradient(135deg,#0f0f1a 0%,#1a1a2e 40%,#252540 100%)',
}

const SURFACE_LABEL: Record<string, string> = {
  cristal: 'Cristal Panorámico', moqueta: 'Moqueta', cemento: 'Cemento',
}

// ── GlassCard with spotlight ──────────────────────────────────────────────────
function GlassCard({ className = '', style = {}, children, onClick }: {
  className?: string; style?: CSSProperties; children: ReactNode; onClick?: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)

  const onMove = (e: React.MouseEvent) => {
    if (!ref.current) return
    const r = ref.current.getBoundingClientRect()
    const x = e.clientX - r.left, y = e.clientY - r.top
    ref.current.style.background = `radial-gradient(circle at ${x}px ${y}px,rgba(183,196,255,0.08) 0%,rgba(18,33,49,0.40) 50%)`
  }
  const onLeave = () => {
    if (ref.current) ref.current.style.background = 'rgba(18,33,49,0.40)'
  }

  return (
    <div
      ref={ref}
      className={`ucv-glass ${className}`}
      style={style}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      onClick={onClick}
    >
      {children}
    </div>
  )
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function PublicBookingForm({ clubSlug, courtsWithAvailability, slots, prefillName = '', prefillPhone = '', isStaff = false }: Props) {
  const isPlayerPrefilled = !!prefillName
  const searchParams = useSearchParams()
  const router = useRouter()
  const slotSectionRef = useRef<HTMLDivElement>(null)

  const selectedCourtId = searchParams.get('courtId') ?? courtsWithAvailability[0]?.id ?? ''
  const selectedDate = searchParams.get('date') ?? getToday()

  // ── ui state ─────────────────────────────────────────────────────────────

  // ── booking state ────────────────────────────────────────────────────────
  const [loading, setLoading] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState('')
  const [playerName, setPlayerName] = useState(prefillName)
  const [playerPhone, setPlayerPhone] = useState(prefillPhone)
  const [ballsSelected, setBallsSelected] = useState(false)
  const [racketsSelected, setRacketsSelected] = useState(false)
  const [racketCount, setRacketCount] = useState(1)
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'at_club'>('at_club')
  const [bookingSuccess, setBookingSuccess] = useState(false)
  const [createdRef, setCreatedRef] = useState('')
  const [bookingError, setBookingError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [directSlot, setDirectSlot] = useState<DirectSlot | null>(null)

  // ── week explorer (oculto hasta que lo pidan desde una card) ────────────────
  const [weekExplorerOpen, setWeekExplorerOpen] = useState(false)
  const [weekExplorerCourtId, setWeekExplorerCourtId] = useState<string | undefined>(undefined)

  function openWeekExplorer(courtId?: string) {
    setWeekExplorerCourtId(courtId)
    setWeekExplorerOpen(true)
  }

  useEffect(() => {
    if (weekExplorerOpen) {
      slotSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [weekExplorerOpen, weekExplorerCourtId])

  // ── auto-open modal from URL ?slot= param (week view confirm flow) ─────────
  const autoSlot   = searchParams.get('slot') ?? ''
  const autoCtxKey = [searchParams.get('courtId'), searchParams.get('date'), autoSlot]
    .filter(Boolean).join('|')
  const processedAutoKey = useRef('')

  // ── computed ─────────────────────────────────────────────────────────────
  const slotMap = useMemo(() => new Map(slots.map(s => [s.start, s])), [slots])
  const slotDuration = useMemo(() => slots.length ? computeDurMin(slots[0].start, slots[0].end) : 90, [slots])
  const availableSlots = useMemo(() => slots.filter(s => s.available), [slots])
  const availableCount = availableSlots.length
  const selectedSlotObj = useMemo(() => slotMap.get(selectedSlot) ?? null, [slotMap, selectedSlot])
  const selectedCourtName = useMemo(
    () => courtsWithAvailability.find(c => c.id === selectedCourtId)?.name ?? '',
    [courtsWithAvailability, selectedCourtId],
  )

  const courtMeta = useMemo(
    () => Object.fromEntries(
      courtsWithAvailability.map(c => [c.id, { surface: c.surface, isIndoor: c.isIndoor }])
    ),
    [courtsWithAvailability],
  )

  // Slot info to show in modal — direct from WeekSlotExplorer (no nav) or from URL+slotMap
  const activeModalSlot = useMemo<DirectSlot | null>(() => {
    if (directSlot) return directSlot
    if (!selectedSlotObj || !selectedCourtId) return null
    return {
      courtId: selectedCourtId,
      courtName: selectedCourtName,
      date: selectedDate,
      start: selectedSlotObj.start,
      end: selectedSlotObj.end,
      price: selectedSlotObj.price,
    }
  }, [directSlot, selectedSlotObj, selectedCourtId, selectedCourtName, selectedDate])

  useEffect(() => {
    if (!autoSlot || autoCtxKey === processedAutoKey.current) return
    const found = slotMap.get(autoSlot)
    if (found?.available) {
      processedAutoKey.current = autoCtxKey
      setSelectedSlot(autoSlot)
      setShowModal(true)
    }
  }, [autoSlot, autoCtxKey, slotMap])

  const totalPrice = useMemo(() => {
    const base = activeModalSlot?.price ?? 0
    return base + (ballsSelected ? 500 : 0) + (racketsSelected ? 1500 * racketCount : 0)
  }, [activeModalSlot, ballsSelected, racketsSelected, racketCount])

  // Bento layout
  const featuredCourt = courtsWithAvailability.find(c => c.id === selectedCourtId) ?? courtsWithAvailability[0] ?? null
  const otherCourts = courtsWithAvailability.filter(c => c.id !== featuredCourt?.id)
  const miniCourts = otherCourts.slice(0, 2)
  const horizontalCourts = otherCourts.slice(2)

  const today = getToday()
  const tomorrow = getTomorrow()

  // ── navigation ───────────────────────────────────────────────────────────
  const handleCourtSelect = useCallback((courtId: string, quickSlot?: string) => {
    if (quickSlot) {
      if (courtId === selectedCourtId && slotMap.has(quickSlot)) {
        // Same court already loaded — open modal directly without navigation
        setSelectedSlot(quickSlot)
        setDirectSlot(null)
        setBookingError('')
        setShowModal(true)
      } else {
        const p = new URLSearchParams({ courtId, date: today, slot: quickSlot })
        router.push(`/${clubSlug}/book?${p}`)
      }
    } else {
      openWeekExplorer(courtId)
    }
  }, [clubSlug, today, router, selectedCourtId, slotMap]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── booking ──────────────────────────────────────────────────────────────
  async function doBooking() {
    if (!activeModalSlot) return
    if (!playerName.trim()) { setBookingError('Por favor ingresá tu nombre.'); return }
    if (!isPlayerPrefilled && !playerPhone.trim()) { setBookingError('Por favor ingresá tu teléfono.'); return }
    setLoading(true); setBookingError('')
    try {
      const { courtId, date, start: startStr, end: endStr } = activeModalSlot
      const startFmt = startStr.length === 5 ? `${startStr}:00` : startStr
      const endFmt   = endStr.length === 5   ? `${endStr}:00`   : endStr
      const start = new Date(`${date}T${startFmt}`)
      const end   = new Date(`${date}T${endFmt}`)
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courtId,
          startTime: start.toISOString(),
          endTime: end.toISOString(),
          playerName: playerName.trim(),
          playerPhone: playerPhone.trim() || undefined,
          paymentMethod,
        }),
      })
      const payload = await res.json()
      if (!res.ok) throw new Error(typeof payload.error === 'string' ? payload.error : 'No se pudo reservar')
      toast.success('¡Reserva confirmada!')
      setCreatedRef(payload.id ? (payload.id as string).slice(0, 8).toUpperCase() : 'PB' + Date.now().toString(36).toUpperCase())
      setShowModal(false)
      setBookingSuccess(true)
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : 'Error inesperado')
    } finally {
      setLoading(false)
    }
  }

  function resetForm() {
    setBookingSuccess(false); setSelectedSlot(''); setDirectSlot(null)
    setPlayerName(prefillName); setPlayerPhone(prefillPhone)
    setBallsSelected(false); setRacketsSelected(false); setRacketCount(1)
    setPaymentMethod('at_club'); setBookingError('')
  }

  function closeModal() {
    setShowModal(false); setDirectSlot(null)
  }

  // ── success ──────────────────────────────────────────────────────────────
  if (bookingSuccess) {
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div className="pbf-success">
          <div className="pbf-success-icon">
            <CheckCircle size={40} color="#00dbe9" weight="light" />
          </div>
          <p className="pbf-success-tag">Reserva confirmada</p>
          <h2 className="pbf-success-title">¡Nos vemos en la cancha!</h2>
          <div className="pbf-success-ref">Ref: #{createdRef}</div>
          <p className="pbf-success-desc">Tu reserva fue procesada exitosamente. ¡Te esperamos!</p>
          <div className="pbf-success-actions">
            {isPlayerPrefilled ? (
              <>
                <Link href="/jugador/reservas" className="pbf-success-cta" style={{ display: 'inline-flex', alignItems: 'center', gap: '.5rem' }}>
                  Ver mi reserva <ArrowRight size={16} />
                </Link>
                <button className="pbf-success-cta-ghost" onClick={resetForm}>
                  Reservar otro horario
                </button>
              </>
            ) : (
              <button className="pbf-success-cta" onClick={resetForm} style={{ display: 'inline-flex', alignItems: 'center', gap: '.5rem' }}>
                Reservar otro horario <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      </>
    )
  }

  // ── main ─────────────────────────────────────────────────────────────────
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <div className="ucv-section" style={{ paddingBottom: '3rem' }}>

        {/* ── SECTION HEADER ── */}
        <header className="ucv-header">
          <h1 className="ucv-headline">Canchas Disponibles</h1>
          <p className="ucv-subtitle">
            Disponibilidad en tiempo real. Seleccioná tu cancha y horario ideal.
          </p>
        </header>

        {/* ── BENTO GRID ── */}
        <div className="ucv-grid">

          {/* Featured court */}
          {featuredCourt && (
            <div className={`ucv-col-8 ucv-glass ucv-featured ucv-glass-sel`}
              style={{ background: SURFACE_GRAD[featuredCourt.surface] ?? SURFACE_GRAD.cristal }}
              onClick={() => handleCourtSelect(featuredCourt.id)}
              role="button"
              tabIndex={0}
              onKeyDown={e => { if (e.key === 'Enter') handleCourtSelect(featuredCourt.id) }}
              aria-label={`Cancha seleccionada: ${featuredCourt.name}`}
            >
              <div className="ucv-featured-grid" aria-hidden="true" />
              <div className="ucv-featured-overlay" aria-hidden="true" />

              <div className="ucv-featured-top">
                <div className="ucv-featured-court-label">
                  <PadelCourtIcon size={20} color="#b7c4ff" aria-hidden="true" />
                  <span className="ucv-featured-court-tag">{featuredCourt.name}</span>
                </div>
                <span className={`ucv-avail-badge ${featuredCourt.hasAvailable ? 'ucv-avail-now' : 'ucv-avail-none'}`}>
                  {featuredCourt.hasAvailable ? 'DISPONIBLE HOY' : 'COMPLETO HOY'}
                </span>
              </div>

              <div className="ucv-featured-bottom">
                <h2 className="ucv-featured-name">
                  {SURFACE_LABEL[featuredCourt.surface] ?? featuredCourt.surface},&nbsp;
                  {featuredCourt.isIndoor ? 'Indoor' : 'Al Aire Libre'}
                </h2>
                {featuredCourt.firstAvailableTime && (
                  <div className="ucv-featured-label">
                    <span>PRÓXIMO LIBRE</span>
                    <span className="ucv-featured-label-time">{fmt(featuredCourt.firstAvailableTime)}</span>
                  </div>
                )}
                <div className="ucv-featured-btns">
                  {featuredCourt.firstAvailableTime ? (
                    <button
                      className="ucv-btn-primary"
                      onClick={e => {
                        e.stopPropagation()
                        handleCourtSelect(featuredCourt.id, featuredCourt.firstAvailableTime!)
                      }}
                    >
                      Reservar {fmt(featuredCourt.firstAvailableTime)}
                    </button>
                  ) : (
                    <button className="ucv-btn-primary" style={{ opacity: .5, cursor: 'not-allowed' }} disabled>
                      Sin turnos hoy
                    </button>
                  )}
                  <button
                    className="ucv-btn-secondary"
                    onClick={e => { e.stopPropagation(); openWeekExplorer(featuredCourt.id) }}
                  >
                    Ver disponibilidad semanal
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Mini courts (right column) */}
          {miniCourts.length > 0 && (
            <div className="ucv-col-4">
              {miniCourts.map(court => (
                <GlassCard
                  key={court.id}
                  className="ucv-mini"
                  onClick={() => handleCourtSelect(court.id)}
                >
                  <div className="ucv-mini-top">
                    <div className="ucv-mini-left">
                      <div className="ucv-mini-icon" aria-hidden="true">
                        <PadelCourtIcon size={20} color="#b7c4ff" />
                      </div>
                      <div>
                        <span className="ucv-mini-name">{court.name}</span>
                        <div className="ucv-mini-sub">{SURFACE_LABEL[court.surface] ?? court.surface} · {court.isIndoor ? 'Indoor' : 'Outdoor'}</div>
                      </div>
                    </div>
                    <span
                      className={`ucv-mini-dot ${court.hasAvailable ? 'ucv-mini-dot-avail' : 'ucv-mini-dot-busy'}`}
                      role="img"
                      aria-label={court.hasAvailable ? 'Disponible hoy' : 'Sin turnos hoy'}
                    />
                  </div>
                  <div className="ucv-mini-bottom">
                    {court.firstAvailableTime ? (
                      <>
                        <div className="ucv-mini-label">
                          <span>PRÓXIMO LIBRE</span>
                          <span className="ucv-mini-time">{fmt(court.firstAvailableTime)}</span>
                        </div>
                        <button
                          className="ucv-mini-book-btn"
                          onClick={e => { e.stopPropagation(); handleCourtSelect(court.id, court.firstAvailableTime!) }}
                        >
                          Reservar {fmt(court.firstAvailableTime)}
                        </button>
                      </>
                    ) : (
                      <div className="ucv-mini-label"><span>SIN TURNOS HOY</span></div>
                    )}
                    <button
                      className="ucv-mini-week-btn"
                      onClick={e => { e.stopPropagation(); openWeekExplorer(court.id) }}
                    >
                      Ver disponibilidad semanal
                    </button>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}

          {/* Horizontal courts (bottom row) */}
          {horizontalCourts.map(court => (
            <GlassCard
              key={court.id}
              className="ucv-col-6 ucv-horiz"
              onClick={() => handleCourtSelect(court.id)}
            >
              <div className="ucv-horiz-left">
                <div className="ucv-horiz-icon" aria-hidden="true">
                  <PadelCourtIcon size={28} color="#b7c4ff" />
                </div>
                <div>
                  <p className="ucv-horiz-name">{court.name}</p>
                  <p className="ucv-horiz-sub">
                    {SURFACE_LABEL[court.surface] ?? court.surface} · {court.isIndoor ? 'Indoor' : 'Outdoor'}
                  </p>
                </div>
              </div>
              <button
                className="ucv-horiz-btn"
                onClick={e => { e.stopPropagation(); openWeekExplorer(court.id) }}
                aria-label={`Ver disponibilidad semanal de ${court.name}`}
                title="Ver disponibilidad semanal"
              >
                <CalendarBlank size={20} />
              </button>
            </GlassCard>
          ))}
        </div>

        {/* ── DIVIDER + SLOT EXPLORER — ocultos hasta pedir "Ver disponibilidad semanal" ── */}
        <div ref={slotSectionRef}>
          {weekExplorerOpen ? (
            <>
              <div className="ucv-divider">
                <div className="ucv-divider-line" />
                <span className="ucv-divider-label">Horarios disponibles</span>
                <div className="ucv-divider-line" />
              </div>
              <WeekSlotExplorer
                key={weekExplorerCourtId ?? 'all'}
                clubSlug={clubSlug}
                courtMeta={courtMeta}
                canNavigateWeeks={isStaff}
                initialCourtId={weekExplorerCourtId}
                onSlotClick={info => { setDirectSlot(info); setShowModal(true) }}
              />
            </>
          ) : (
            <div className="ucv-week-cta-wrap">
              <button type="button" className="ucv-week-cta" onClick={() => openWeekExplorer()}>
                Ver disponibilidad semanal de todas las canchas
              </button>
            </div>
          )}
        </div>

      </div>

      {/* ── BOOKING MODAL ── */}
      {showModal && activeModalSlot && (
        <div
          className="pbf-overlay"
          onClick={e => { if (e.target === e.currentTarget) closeModal() }}
          role="dialog" aria-modal="true" aria-label="Confirmar reserva"
        >
          <div className="pbf-modal">
            <div className="pbf-mhead">
              <div>
                <p className="pbf-mtag">Confirmar Reserva</p>
                <p className="pbf-mcourtname">{activeModalSlot.courtName}</p>
                {(() => {
                  const meta = courtMeta[activeModalSlot.courtId]
                  if (!meta) return null
                  const surface = SURFACE_LABEL[meta.surface] ?? meta.surface
                  return (
                    <p className="pbf-mcourttype">{surface} · {meta.isIndoor ? 'Indoor' : 'Outdoor'}</p>
                  )
                })()}
                <p className="pbf-mtime">{fmt(activeModalSlot.start)} – {fmt(activeModalSlot.end)}</p>
                <p className="pbf-mprice">{fmtARS(activeModalSlot.price)} base</p>
              </div>
              <button className="pbf-mclose" onClick={closeModal} aria-label="Cerrar">
                <X size={16} />
              </button>
            </div>
            <div className="pbf-mdivider" />
            <div className="pbf-mbody">

              {isPlayerPrefilled ? (
                <div className="pbf-player-card">
                  <div className="pbf-player-avatar" aria-hidden="true">
                    {playerName.split(' ').slice(0, 2).map(w => w[0] ?? '').join('').toUpperCase()}
                  </div>
                  <div className="pbf-player-info">
                    <p className="pbf-player-name">{playerName}</p>
                    <p className="pbf-player-phone">{playerPhone || 'Sin teléfono registrado'}</p>
                  </div>
                  <svg className="pbf-lock-icon" width="14" height="14" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                    <path d="M208 96h-24V72a56 56 0 0 0-112 0v24H48a16 16 0 0 0-16 16v96a16 16 0 0 0 16 16h160a16 16 0 0 0 16-16v-96a16 16 0 0 0-16-16ZM88 72a40 40 0 0 1 80 0v24H88Zm120 136H48v-96h160Z"/>
                  </svg>
                </div>
              ) : (
                <>
                  <div className="pbf-field">
                    <label className="pbf-label" htmlFor="pbf-name">Nombre del jugador</label>
                    <input id="pbf-name" className="pbf-input" type="text" placeholder="Tu nombre completo" value={playerName} onChange={e => setPlayerName(e.target.value)} autoComplete="name" />
                  </div>
                  <div className="pbf-field">
                    <label className="pbf-label" htmlFor="pbf-phone">Teléfono de contacto</label>
                    <input id="pbf-phone" className="pbf-input" type="tel" placeholder="+54 11 1234-5678" value={playerPhone} onChange={e => setPlayerPhone(e.target.value)} autoComplete="tel" />
                  </div>
                </>
              )}

              <p className="pbf-label" style={{ marginBottom: '.375rem' }}>Equipamiento adicional</p>
              <div className="pbf-addon">
                <div className="pbf-addon-info">
                  <span className="pbf-addon-name">Pelotas</span>
                  <span className="pbf-addon-price">+$500</span>
                </div>
                <div className="pbf-addon-ctrl">
                  <button className={`pbf-chk-btn ${ballsSelected ? 'pbf-chk-on' : 'pbf-chk-off'}`} onClick={() => setBallsSelected(v => !v)} aria-pressed={ballsSelected} aria-label="Agregar pelotas">
                    {ballsSelected ? <Check size={14} /> : <Plus size={14} />}
                  </button>
                </div>
              </div>
              <div className="pbf-addon">
                <div className="pbf-addon-info">
                  <span className="pbf-addon-name">Paletas</span>
                  <span className="pbf-addon-price">+$1.500 / unidad</span>
                </div>
                <div className="pbf-addon-ctrl">
                  {racketsSelected && (
                    <>
                      <button className="pbf-qty-btn" onClick={() => setRacketCount(v => Math.max(1, v - 1))} disabled={racketCount <= 1} aria-label="Menos">−</button>
                      <span className="pbf-qty-val">{racketCount}</span>
                      <button className="pbf-qty-btn" onClick={() => setRacketCount(v => Math.min(4, v + 1))} disabled={racketCount >= 4} aria-label="Más">+</button>
                    </>
                  )}
                  <button className={`pbf-chk-btn ${racketsSelected ? 'pbf-chk-on' : 'pbf-chk-off'}`} onClick={() => setRacketsSelected(v => !v)} aria-pressed={racketsSelected} aria-label="Agregar paletas">
                    {racketsSelected ? <Check size={14} /> : <Plus size={14} />}
                  </button>
                </div>
              </div>

              <p className="pbf-label" style={{ margin: '.5rem 0 .375rem' }}>Método de pago</p>
              <div className="pbf-pay-row">
                <button className={`pbf-pay-btn ${paymentMethod === 'card' ? 'pbf-pay-on' : 'pbf-pay-off'}`} onClick={() => setPaymentMethod('card')} aria-pressed={paymentMethod === 'card'}>
                  <span className="pbf-pay-icon" style={{ display: 'flex', justifyContent: 'center', marginBottom: '.25rem' }}>
                    <CreditCard size={20} />
                  </span>
                  Tarjeta
                </button>
                <button className={`pbf-pay-btn ${paymentMethod === 'at_club' ? 'pbf-pay-on' : 'pbf-pay-off'}`} onClick={() => setPaymentMethod('at_club')} aria-pressed={paymentMethod === 'at_club'}>
                  <span className="pbf-pay-icon" style={{ display: 'flex', justifyContent: 'center', marginBottom: '.25rem' }}>
                    <Buildings size={20} />
                  </span>
                  En el club
                </button>
              </div>

              <div className="pbf-sum" style={{ marginTop: '.5rem' }}>
                <div className="pbf-sum-row">
                  <span className="pbf-sum-lbl">Cancha ({computeDurMin(activeModalSlot.start, activeModalSlot.end)} min)</span>
                  <span className="pbf-sum-val">{fmtARS(activeModalSlot.price)}</span>
                </div>
                {ballsSelected && <div className="pbf-sum-row"><span className="pbf-sum-lbl">Pelotas</span><span className="pbf-sum-val">$500</span></div>}
                {racketsSelected && <div className="pbf-sum-row"><span className="pbf-sum-lbl">Paletas × {racketCount}</span><span className="pbf-sum-val">{fmtARS(1500 * racketCount)}</span></div>}
                <div className="pbf-sum-sep" />
                <div className="pbf-sum-row">
                  <span className="pbf-sum-total-lbl">Total</span>
                  <span className="pbf-sum-total-val">{fmtARS(totalPrice)}</span>
                </div>
              </div>

              {bookingError && (
                <div className="pbf-err">
                  <Warning size={16} weight="fill" aria-hidden="true" />
                  <span>{bookingError}</span>
                </div>
              )}

              <button className="pbf-confirm" onClick={doBooking} disabled={loading}>
                {loading ? <TennisBallLoader variant="inline" label="Procesando…" /> : `Confirmar Reserva · ${fmtARS(totalPrice)}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
