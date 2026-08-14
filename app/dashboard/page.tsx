import { prisma } from '@/lib/db/prisma'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import {
  CalendarBlank, CurrencyDollar, TrendUp, ArrowRight,
  Bell, Plus, Funnel, MagnifyingGlass, Buildings,
} from '@phosphor-icons/react/dist/ssr'
import CancelBookingButton from './bookings/CancelBookingButton'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Dashboard',
  description: 'Administrá tu club de pádel: reservas, canchas, finanzas y configuración desde un solo lugar.',
}

// ─── Data fetching (preserved exactly) ─────────────────────────────────────
async function getStats(userId: string) {
  const profile = await prisma.profile.findUnique({ where: { id: userId } })
  if (!profile?.clubId) return null
  const club = await prisma.club.findUnique({ where: { id: profile.clubId } })
  if (!club) return null

  const today = new Date(); today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1)
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)

  const [todayCount, monthCount, confirmedCount, totalRevenue, recentBookings] = await Promise.all([
    prisma.booking.count({ where: { clubId: club.id, startTime: { gte: today, lt: tomorrow } } }),
    prisma.booking.count({ where: { clubId: club.id, startTime: { gte: monthStart } } }),
    prisma.booking.count({ where: { clubId: club.id, status: 'confirmed' } }),
    prisma.booking.aggregate({ where: { clubId: club.id, status: 'confirmed' }, _sum: { amount: true } }),
    prisma.booking.findMany({
      where: { clubId: club.id },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { court: { select: { name: true } } },
    }),
  ])

  return { club, todayCount, monthCount, confirmedCount, totalRevenue: Number(totalRevenue._sum.amount ?? 0), recentBookings }
}

// ─── Styles ─────────────────────────────────────────────────────────────────
const dpCss = `
  /* ── Dashboard Page · Luminous Velocity ── */
  @keyframes dp-pulse {
    0%, 100% { box-shadow: 0 0 0 0 rgba(0,219,233,0.50); }
    50%       { box-shadow: 0 0 0 6px rgba(0,219,233,0); }
  }
  @keyframes dp-fadein {
    from { opacity: 0; transform: translateY(12px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* ── Header ── */
  .dp-header {
    display: flex; align-items: flex-start; justify-content: space-between;
    flex-wrap: wrap; gap: 1.5rem; margin-bottom: 2.5rem;
    animation: dp-fadein .4s ease both;
  }
  .dp-control-label {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .625rem; font-weight: 700; letter-spacing: .18em;
    text-transform: uppercase; color: #00dbe9; margin-bottom: .5rem;
  }
  .dp-club-row { display: flex; align-items: center; flex-wrap: wrap; gap: .875rem; }
  .dp-club-name {
    font-family: var(--font-montserrat), sans-serif;
    font-size: clamp(1.625rem, 4vw, 2.5rem); font-weight: 800;
    color: #d4e4fa; letter-spacing: -.03em; line-height: 1.05;
  }
  .dp-activo {
    display: inline-flex; align-items: center; gap: .375rem;
    padding: .375rem 1rem; border-radius: 9999px;
    background: rgba(0,219,233,0.12); border: 1px solid rgba(0,219,233,0.30);
    color: #00dbe9;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .625rem; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;
    animation: dp-pulse 2.5s ease-in-out infinite;
  }
  .dp-activo-dot {
    width: 6px; height: 6px; border-radius: 9999px; background: #00dbe9;
    flex-shrink: 0;
  }
  .dp-header-right { display: flex; align-items: center; gap: .75rem; flex-shrink: 0; }
  .dp-user-pill {
    display: flex; align-items: center; gap: .625rem;
    padding: .375rem .875rem .375rem .375rem;
    background: rgba(18,33,49,0.70); border: 1px solid rgba(183,196,255,0.12);
    border-radius: 9999px;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; font-weight: 500; color: #c3c5d9;
  }
  .dp-user-avatar {
    width: 28px; height: 28px; border-radius: 9999px; flex-shrink: 0;
    background: linear-gradient(135deg, #0052ff 0%, #00dbe9 100%);
  }
  .dp-bell {
    width: 40px; height: 40px; border-radius: 50%; flex-shrink: 0;
    background: rgba(18,33,49,0.70); border: 1px solid rgba(183,196,255,0.12);
    display: flex; align-items: center; justify-content: center;
    color: #c3c5d9; cursor: pointer; transition: background .2s, border-color .2s;
  }
  .dp-bell:hover { background: rgba(39,54,71,0.60); border-color: rgba(183,196,255,0.25); }

  /* ── Stats grid ── */
  .dp-stats-grid {
    display: grid; grid-template-columns: 1fr;
    gap: 1.25rem; margin-bottom: 2rem;
    animation: dp-fadein .45s .05s ease both;
  }
  @media (min-width: 640px) { .dp-stats-grid { grid-template-columns: repeat(2, 1fr); } }
  @media (min-width: 1024px) { .dp-stats-grid { grid-template-columns: repeat(3, 1fr); } }

  .dp-stat-card {
    background: rgba(18,33,49,0.40);
    backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(183,196,255,0.10);
    border-radius: 1.5rem; padding: 1.75rem;
    position: relative; overflow: hidden;
    transition: border-color .3s, box-shadow .3s, transform .3s;
  }
  .dp-stat-card:hover {
    border-color: rgba(0,219,233,0.25);
    box-shadow: 0 8px 24px rgba(0,82,255,0.12);
    transform: translateY(-4px);
  }
  .dp-stat-card::before {
    content: ''; position: absolute; inset: 0; pointer-events: none;
    background: linear-gradient(135deg, rgba(255,255,255,0.04) 0%, transparent 60%);
  }

  .dp-stat-top {
    display: flex; align-items: flex-start; justify-content: space-between;
    margin-bottom: 1.25rem;
  }
  .dp-stat-icon-wrap {
    width: 44px; height: 44px; border-radius: .875rem; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
  }
  .dp-stat-icon-teal { background: rgba(0,219,233,0.12); }
  .dp-stat-icon-blue { background: rgba(0,82,255,0.12); }
  .dp-stat-icon-primary { background: rgba(183,196,255,0.10); }

  .dp-stat-number {
    font-family: var(--font-montserrat), sans-serif;
    font-size: 2.25rem; font-weight: 800; letter-spacing: -.04em;
    line-height: 1; margin-bottom: .375rem;
  }
  .dp-stat-label {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; font-weight: 500; color: rgba(195,197,217,0.60);
    margin-bottom: .875rem;
  }
  .dp-stat-sub {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6875rem; font-weight: 600; color: rgba(195,197,217,0.50);
    display: flex; align-items: center; gap: .375rem;
  }

  /* ── Quick actions ── */
  .dp-actions {
    display: flex; flex-wrap: wrap; gap: .875rem;
    margin-bottom: 2.5rem;
    animation: dp-fadein .5s .10s ease both;
  }
  .dp-btn-primary {
    display: inline-flex; align-items: center; gap: .5rem;
    padding: .75rem 1.75rem; border-radius: 9999px;
    background: #0052ff; color: #fff; text-decoration: none;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-weight: 700; font-size: .875rem; letter-spacing: .02em;
    box-shadow: 0 0 20px rgba(0,82,255,0.35);
    transition: box-shadow .2s, transform .2s;
  }
  .dp-btn-primary:hover { box-shadow: 0 0 28px rgba(0,82,255,0.55); transform: translateY(-2px); }
  .dp-btn-glass {
    display: inline-flex; align-items: center; gap: .5rem;
    padding: .75rem 1.75rem; border-radius: 9999px;
    background: rgba(18,33,49,0.50); border: 1px solid rgba(183,196,255,0.15);
    color: #d4e4fa; text-decoration: none;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-weight: 600; font-size: .875rem;
    backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
    transition: background .2s, border-color .2s, transform .2s;
  }
  .dp-btn-glass:hover {
    background: rgba(39,54,71,0.60); border-color: rgba(183,196,255,0.30);
    transform: translateY(-2px);
  }

  /* ── Table section ── */
  .dp-table-section {
    background: rgba(18,33,49,0.40);
    backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(183,196,255,0.10);
    border-radius: 2rem; overflow: hidden;
    animation: dp-fadein .55s .15s ease both;
  }
  .dp-table-head {
    display: flex; align-items: center; justify-content: space-between;
    padding: 1.75rem 2rem; border-bottom: 1px solid rgba(67,70,86,0.10);
    flex-wrap: wrap; gap: 1rem;
  }
  .dp-table-title {
    font-family: var(--font-montserrat), sans-serif;
    font-weight: 700; font-size: 1.0625rem; color: #d4e4fa; letter-spacing: -.01em;
  }
  .dp-table-actions { display: flex; align-items: center; gap: .625rem; }
  .dp-icon-btn {
    width: 36px; height: 36px; border-radius: .625rem; border: none;
    background: rgba(39,54,71,0.60); color: rgba(195,197,217,0.70);
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; transition: background .2s, color .2s;
  }
  .dp-icon-btn:hover { background: rgba(67,70,86,0.80); color: #d4e4fa; }

  .dp-table { width: 100%; border-collapse: collapse; }
  .dp-th {
    padding: 1rem 2rem;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6875rem; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;
    color: rgba(195,197,217,0.45); text-align: left;
    border-bottom: 1px solid rgba(67,70,86,0.08);
  }
  .dp-tr { border-bottom: 1px solid rgba(67,70,86,0.06); transition: background .15s; }
  .dp-tr:last-child { border-bottom: none; }
  .dp-tr:hover { background: rgba(0,82,255,0.04); }
  .dp-td { padding: 1.125rem 2rem; vertical-align: middle; }

  .dp-player-initial {
    width: 36px; height: 36px; border-radius: .625rem; flex-shrink: 0;
    background: rgba(0,82,255,0.15); display: flex; align-items: center; justify-content: center;
    font-family: var(--font-montserrat), sans-serif;
    font-weight: 800; font-size: .8125rem; color: #b7c4ff;
  }
  .dp-player-name {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-weight: 600; font-size: .875rem; color: #d4e4fa;
  }
  .dp-td-mono {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .8125rem; color: rgba(195,197,217,0.70);
  }
  .dp-td-time {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .8125rem; color: rgba(195,197,217,0.60);
  }

  /* Status pills */
  .dp-pill {
    display: inline-block; padding: .3125rem 1rem; border-radius: 9999px;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .625rem; font-weight: 700; letter-spacing: .10em; text-transform: uppercase;
  }
  .dp-pill-confirmed {
    background: rgba(0,219,233,0.10); border: 1px solid rgba(0,219,233,0.30); color: #00dbe9;
  }
  .dp-pill-cancelled {
    background: rgba(255,107,107,0.10); border: 1px solid rgba(255,107,107,0.25); color: #ff6b6b;
  }
  .dp-pill-no_show {
    background: rgba(195,197,217,0.08); border: 1px solid rgba(195,197,217,0.15); color: rgba(195,197,217,0.60);
  }
  .dp-pill-completed {
    background: rgba(183,196,255,0.10); border: 1px solid rgba(183,196,255,0.20); color: #b7c4ff;
  }

  .dp-player-link { text-decoration: none; display: flex; align-items: center; gap: .75rem; }
  .dp-player-link:hover .dp-player-name { color: #b7c4ff; }
  .dp-detail-link {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6875rem; font-weight: 700; letter-spacing: .06em;
    text-transform: uppercase; color: rgba(183,196,255,0.45);
    text-decoration: none; transition: color .15s; white-space: nowrap;
  }
  .dp-detail-link:hover { color: #b7c4ff; }

  .dp-empty {
    padding: 4rem 2rem; text-align: center;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .875rem; color: rgba(195,197,217,0.40);
  }

  /* ── Mobile booking cards ── */
  .dp-table-wrap { display: block; overflow-x: auto; }
  .dp-book-list  { display: none; flex-direction: column; }

  @media (max-width: 767px) {
    .dp-table-wrap { display: none; }
    .dp-book-list  { display: flex; }
    .dp-table-head { padding: 1.25rem 1rem; }
  }

  .dp-book-card {
    padding: 1.125rem 1.25rem;
    border-bottom: 1px solid rgba(67,70,86,.06);
    display: flex; flex-direction: column; gap: .625rem;
  }
  .dp-book-card:last-child { border-bottom: none; }

  .dp-book-card-top {
    display: flex; align-items: flex-start;
    justify-content: space-between; gap: .75rem;
  }
  .dp-book-card-sub {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; color: rgba(195,197,217,.45); margin-top: .2rem;
  }
  .dp-book-card-meta {
    padding-left: calc(36px + .75rem);
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; color: rgba(195,197,217,.40);
  }
  .dp-book-card-actions {
    padding-left: calc(36px + .75rem);
    display: flex; align-items: center; gap: .75rem; flex-wrap: wrap;
  }

  /* ── No-club state ── */
  .dp-noclub {
    display: flex; align-items: center; justify-content: center;
    min-height: 60vh; padding: 1.5rem;
  }
  .dp-noclub-card {
    max-width: 420px; width: 100%; text-align: center;
    background: rgba(18,33,49,0.40);
    backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(183,196,255,0.10); border-radius: 1.5rem; padding: 3rem 2rem;
  }
`

// ─── Status helpers ──────────────────────────────────────────────────────────
const STATUS_LABEL: Record<string, string> = {
  confirmed: 'Confirmada',
  cancelled: 'Cancelada',
  no_show: 'No show',
  completed: 'Completada',
}

function statusPillClass(status: string) {
  const map: Record<string, string> = {
    confirmed: 'dp-pill dp-pill-confirmed',
    cancelled: 'dp-pill dp-pill-cancelled',
    no_show: 'dp-pill dp-pill-no_show',
    completed: 'dp-pill dp-pill-completed',
  }
  return map[status] ?? 'dp-pill dp-pill-no_show'
}

function formatBookingTime(d: Date) {
  return d.toLocaleDateString('es-AR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
    timeZone: 'America/Argentina/Buenos_Aires',
  })
}

// ─── Page ────────────────────────────────────────────────────────────────────
export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const profile = await prisma.profile.findUnique({ where: { id: user.id }, select: { clubId: true, role: true } })
  if (profile?.role === 'superadmin') redirect('/admin/clubs')

  const stats = await getStats(user.id)

  const userName = (user.user_metadata?.name as string | undefined) ?? user.email ?? 'Admin'

  if (!stats) {
    return (
      <div>
        <style dangerouslySetInnerHTML={{ __html: dpCss }} />
        <div className="dp-noclub">
          <div className="dp-noclub-card">
            <div style={{
              width: '72px', height: '72px', borderRadius: '20px', margin: '0 auto 1.5rem',
              background: 'rgba(0,219,233,0.12)', border: '1px solid rgba(0,219,233,0.30)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Buildings size={34} color="#00dbe9" weight="duotone" />
            </div>
            <h2 style={{
              fontFamily: 'var(--font-montserrat)', fontWeight: 800,
              fontSize: '1.5rem', color: '#d4e4fa', marginBottom: '.75rem',
            }}>
              ¡Bienvenido a AJ Padel Club!
            </h2>
            <p style={{
              fontFamily: 'var(--font-inter), sans-serif',
              fontSize: '.9rem', color: '#c3c5d9', lineHeight: 1.6, marginBottom: '2rem',
            }}>
              Configurá tu club en 3 pasos para empezar a recibir reservas.
            </p>
            <Link
              href="/dashboard/onboarding"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '.5rem',
                padding: '.875rem 2rem', borderRadius: '9999px',
                background: '#0052ff', color: '#fff', textDecoration: 'none',
                fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
                fontWeight: 700, fontSize: '.9375rem',
                boxShadow: '0 0 20px rgba(0,82,255,0.40)',
              }}
            >
              Configurar mi club →
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const { club, todayCount, monthCount, confirmedCount, totalRevenue, recentBookings } = stats
  const occupancyPct = confirmedCount > 0 ? Math.round((todayCount / Math.max(confirmedCount, 1)) * 100) : 0

  // Ring SVG computation (r=28, circumference ≈ 175.93)
  const ringCircumference = 175.93
  const ringOffset = ringCircumference * (1 - Math.min(occupancyPct, 100) / 100)

  const currentMonth = new Date().toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })

  return (
    <div>
      <style dangerouslySetInnerHTML={{ __html: dpCss }} />

      {/* ── HEADER ── */}
      <header className="dp-header">
        <div>
          <p className="dp-control-label">Panel de Control</p>
          <div className="dp-club-row">
            <h1 className="dp-club-name">{club.name.toUpperCase()}</h1>
            <span className="dp-activo" aria-label="Estado: Activo">
              <span className="dp-activo-dot" aria-hidden="true" />
              ACTIVO
            </span>
          </div>
        </div>

        <div className="dp-header-right">
          <div className="dp-user-pill">
            <div className="dp-user-avatar" aria-hidden="true" />
            <span>{userName}</span>
          </div>
          <button className="dp-bell" type="button" aria-label="Notificaciones">
            <Bell size={18} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* ── STATS GRID ── */}
      <div className="dp-stats-grid">

        {/* Reservas hoy */}
        <div className="dp-stat-card">
          <div className="dp-stat-top">
            <div>
              <div className="dp-stat-number" style={{ color: '#00dbe9' }}>{todayCount}</div>
              <div className="dp-stat-label">Reservas hoy</div>
            </div>
            <div className="dp-stat-icon-wrap dp-stat-icon-teal" aria-hidden="true">
              <CalendarBlank size={22} color="#00dbe9" weight="duotone" />
            </div>
          </div>
          {/* Mini sparkline — decorative */}
          <svg width="100%" height="40" viewBox="0 0 180 40" aria-hidden="true" style={{ display: 'block', marginBottom: '.75rem' }}>
            <defs>
              <linearGradient id="spark-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00dbe9" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#00dbe9" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polyline
              points="0,32 22,28 45,20 68,24 90,16 112,22 135,12 158,18 180,8"
              fill="none" stroke="#00dbe9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              opacity="0.8"
            />
            <polygon
              points="0,32 22,28 45,20 68,24 90,16 112,22 135,12 158,18 180,8 180,40 0,40"
              fill="url(#spark-grad)"
            />
          </svg>
          <div className="dp-stat-sub">
            <CalendarBlank size={12} color="#00dbe9" aria-hidden="true" />
            {monthCount} reservas este mes
          </div>
        </div>

        {/* Ingresos confirmados */}
        <div className="dp-stat-card">
          <div className="dp-stat-top">
            <div>
              <div className="dp-stat-number" style={{ color: '#b7c4ff' }}>
                ${totalRevenue.toLocaleString('es-AR')}
              </div>
              <div className="dp-stat-label">Ingresos confirmados</div>
            </div>
            <div className="dp-stat-icon-wrap dp-stat-icon-blue" aria-hidden="true">
              <CurrencyDollar size={22} color="#0052ff" weight="duotone" />
            </div>
          </div>
          {/* Mini bar chart — decorative */}
          <svg width="100%" height="40" viewBox="0 0 180 40" aria-hidden="true" style={{ display: 'block', marginBottom: '.75rem' }}>
            {[
              [0, 25], [26, 18], [52, 30], [78, 14], [104, 32], [130, 22], [156, 28],
            ].map(([x, h], i) => (
              <rect
                key={i}
                x={x} y={40 - h} width="20" height={h}
                rx="4"
                fill={i === 4 ? '#0052ff' : 'rgba(0,82,255,0.25)'}
              />
            ))}
          </svg>
          <div className="dp-stat-sub">
            <CurrencyDollar size={12} color="#b7c4ff" aria-hidden="true" />
            {currentMonth}
          </div>
        </div>

        {/* Ocupación */}
        <div className="dp-stat-card">
          <div className="dp-stat-top">
            <div>
              <div className="dp-stat-number" style={{ color: '#b7c4ff' }}>{occupancyPct}%</div>
              <div className="dp-stat-label">Ocupación</div>
            </div>
            <div className="dp-stat-icon-wrap dp-stat-icon-primary" aria-hidden="true">
              <TrendUp size={22} color="#b7c4ff" weight="duotone" />
            </div>
          </div>
          {/* Ring chart */}
          <svg
            width="64" height="64" viewBox="0 0 64 64"
            aria-label={`${occupancyPct}% de ocupación`}
            style={{ display: 'block', margin: '0 auto .75rem' }}
          >
            <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(183,196,255,0.10)" strokeWidth="6" />
            <circle
              cx="32" cy="32" r="28" fill="none"
              stroke="#0052ff" strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
              transform="rotate(-90 32 32)"
            />
          </svg>
          <div className="dp-stat-sub" style={{ justifyContent: 'center' }}>
            <TrendUp size={12} color="#b7c4ff" aria-hidden="true" />
            {confirmedCount} confirmadas total
          </div>
        </div>
      </div>

      {/* ── QUICK ACTIONS ── */}
      <div className="dp-actions">
        <Link href="/dashboard/bookings/new" className="dp-btn-primary">
          <Plus size={18} aria-hidden="true" />
          Nueva reserva
        </Link>
        <Link href="/dashboard/calendar" className="dp-btn-glass">
          Ver calendario
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      {/* ── RESERVATIONS TABLE ── */}
      <section className="dp-table-section" aria-label="Últimas reservas">
        <div className="dp-table-head">
          <h2 className="dp-table-title">Últimas reservas</h2>
          <div className="dp-table-actions">
            <button className="dp-icon-btn" type="button" aria-label="Buscar">
              <MagnifyingGlass size={16} aria-hidden="true" />
            </button>
            <button className="dp-icon-btn" type="button" aria-label="Filtrar">
              <Funnel size={16} aria-hidden="true" />
            </button>
            <Link
              href="/dashboard/calendar"
              style={{
                fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
                fontSize: '.75rem', fontWeight: 600, color: '#00dbe9',
                textDecoration: 'none', padding: '.375rem .75rem',
                borderRadius: '.625rem', background: 'rgba(0,219,233,0.08)',
                border: '1px solid rgba(0,219,233,0.15)',
                transition: 'background .2s',
              }}
            >
              Ver todas →
            </Link>
          </div>
        </div>

        {recentBookings.length === 0 ? (
          <div className="dp-empty" role="status">Sin reservas aún.</div>
        ) : (
          <>
            {/* ── Desktop table ── */}
            <div className="dp-table-wrap">
              <table className="dp-table" role="table">
                <thead>
                  <tr>
                    <th className="dp-th" scope="col">Jugador</th>
                    <th className="dp-th" scope="col">Cancha</th>
                    <th className="dp-th" scope="col">Fecha y hora</th>
                    <th className="dp-th" scope="col">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBookings.map((b) => (
                    <tr key={b.id} className="dp-tr">
                      <td className="dp-td">
                        <Link href={`/dashboard/bookings/${b.id}`} className="dp-player-link">
                          <div className="dp-player-initial" aria-hidden="true">
                            {b.playerName.charAt(0).toUpperCase()}
                          </div>
                          <span className="dp-player-name">{b.playerName}</span>
                        </Link>
                      </td>
                      <td className="dp-td">
                        <span className="dp-td-mono">{b.court.name}</span>
                      </td>
                      <td className="dp-td">
                        <span className="dp-td-time">{formatBookingTime(b.startTime)}</span>
                      </td>
                      <td className="dp-td">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
                          <span className={statusPillClass(b.status)}>
                            {STATUS_LABEL[b.status] ?? b.status}
                          </span>
                          {b.status === 'confirmed' && (
                            <CancelBookingButton
                              bookingId={b.id}
                              playerName={b.playerName}
                              startTime={b.startTime.toISOString()}
                            />
                          )}
                          <Link href={`/dashboard/bookings/${b.id}`} className="dp-detail-link">
                            Ver →
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ── Mobile cards ── */}
            <div className="dp-book-list" aria-label="Últimas reservas">
              {recentBookings.map((b) => (
                <div key={b.id} className="dp-book-card">
                  <div className="dp-book-card-top">
                    <Link href={`/dashboard/bookings/${b.id}`} className="dp-player-link">
                      <div className="dp-player-initial" aria-hidden="true">
                        {b.playerName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="dp-player-name">{b.playerName}</div>
                        <div className="dp-book-card-sub">{b.court.name}</div>
                      </div>
                    </Link>
                    <span className={statusPillClass(b.status)}>
                      {STATUS_LABEL[b.status] ?? b.status}
                    </span>
                  </div>
                  <div className="dp-book-card-meta">{formatBookingTime(b.startTime)}</div>
                  <div className="dp-book-card-actions">
                    {b.status === 'confirmed' && (
                      <CancelBookingButton
                        bookingId={b.id}
                        playerName={b.playerName}
                        startTime={b.startTime.toISOString()}
                      />
                    )}
                    <Link href={`/dashboard/bookings/${b.id}`} className="dp-detail-link">
                      Ver detalle →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  )
}
