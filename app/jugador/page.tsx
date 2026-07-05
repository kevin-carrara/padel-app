import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/db/prisma'
import {
  SquaresFour, Buildings, CalendarBlank, Users, CurrencyDollar, Gear,
  CalendarCheck, MapPin, UserCircle, Lightning, Bell, SignOut, ArrowRight,
  TennisBall,
} from '@phosphor-icons/react/dist/ssr'

export const dynamic = 'force-dynamic'

function formatMatchDate(startTime: Date) {
  const tz = new Date(startTime.toLocaleString('en-US', { timeZone: 'America/Argentina/Buenos_Aires' }))
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Argentina/Buenos_Aires' }))
  const fullDays = ['DOMINGO', 'LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO']
  const d = String(tz.getDate()).padStart(2, '0')
  const m = String(tz.getMonth() + 1).padStart(2, '0')
  const h = String(tz.getHours()).padStart(2, '0')
  const min = String(tz.getMinutes()).padStart(2, '0')
  return {
    dateLabel: `${fullDays[tz.getDay()]}, ${d}/${m}`,
    timeLabel: `${h}:${min} HS`,
    isToday: tz.toDateString() === now.toDateString(),
  }
}

const pdCss = `
  /* ── Player Dashboard · Luminous Velocity ── */
  .pd-root {
    background: #051424;
    color: #d4e4fa;
    min-height: 100vh;
    font-family: var(--font-montserrat), sans-serif;
    overflow-x: hidden;
  }

  /* ── Background mesh ── */
  .pd-bg-mesh {
    position: fixed; top: 0; left: 0; width: 100%; height: 100%;
    z-index: 0; pointer-events: none;
    background:
      radial-gradient(circle at 20% 30%, rgba(0,82,255,0.10) 0%, transparent 50%),
      radial-gradient(circle at 80% 70%, rgba(0,219,233,0.06) 0%, transparent 50%);
  }

  /* ── Sidebar (desktop) ── */
  .pd-sidebar {
    display: none;
    position: fixed; left: 0; top: 0;
    width: 256px; height: 100vh;
    background: rgba(18,33,49,0.60);
    backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
    border-right: 1px solid rgba(67,70,86,0.10);
    flex-direction: column;
    padding: 1.5rem;
    z-index: 40;
    box-sizing: border-box;
  }
  @media (min-width: 768px) { .pd-sidebar { display: flex; } }

  .pd-sidebar-brand {
    font-family: var(--font-montserrat), sans-serif;
    font-size: 1.5rem; font-weight: 700;
    color: #b7c4ff; letter-spacing: -.02em;
    text-decoration: none; display: block;
  }
  .pd-sidebar-sublabel {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .625rem; font-weight: 600;
    letter-spacing: .15em; text-transform: uppercase;
    color: #c3c5d9; margin-top: .25rem;
  }

  .pd-nav-list {
    display: flex; flex-direction: column; gap: .5rem;
    flex: 1; margin-top: 2rem;
    list-style: none; padding: 0;
  }
  .pd-nav-item {
    display: flex; align-items: center; gap: .75rem;
    padding: .75rem 1rem; border-radius: .5rem;
    text-decoration: none; color: #c3c5d9;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; font-weight: 600;
    letter-spacing: .1em; text-transform: uppercase;
    transition: transform .2s cubic-bezier(.34,1.56,.64,1), color .15s, background .15s;
  }
  .pd-nav-item:hover { color: #b7c4ff; transform: translateX(4px); }
  .pd-nav-item.pd-nav-active {
    background: #0052ff; color: #fff;
    box-shadow: 0 0 15px rgba(0,82,255,0.30);
  }
  .pd-nav-item.pd-nav-active:hover { transform: none; }
  .pd-nav-item:focus-visible { outline: 2px solid #00dbe9; outline-offset: 2px; }

  .pd-sidebar-bottom {
    border-top: 1px solid rgba(67,70,86,0.10);
    padding-top: 1.5rem; margin-top: auto;
  }
  .pd-user-row {
    display: flex; align-items: center; gap: .75rem; margin-bottom: 1.5rem;
  }
  .pd-avatar {
    border-radius: 9999px;
    border: 1px solid rgba(183,196,255,0.20);
    overflow: hidden; flex-shrink: 0;
    background: rgba(18,33,49,1);
    display: flex; align-items: center; justify-content: center;
    font-family: var(--font-montserrat), sans-serif;
    font-weight: 700; color: #b7c4ff;
  }
  .pd-avatar-lg { width: 2.5rem; height: 2.5rem; font-size: .75rem; }
  .pd-avatar-sm { width: 2rem; height: 2rem; font-size: .5rem; }

  .pd-user-name {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; font-weight: 700;
    letter-spacing: .1em; text-transform: uppercase;
    color: #d4e4fa;
  }
  .pd-user-badge { font-size: .625rem; color: rgba(183,196,255,0.70); margin-top: .15rem; }

  .pd-signout-btn {
    width: 100%; display: flex; align-items: center; justify-content: center; gap: .5rem;
    padding: .75rem 1rem; border-radius: .5rem;
    border: 1px solid rgba(67,70,86,0.30);
    background: transparent; cursor: pointer; color: #c3c5d9;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; font-weight: 600;
    letter-spacing: .1em; text-transform: uppercase;
    transition: background .2s, color .2s, border-color .2s;
  }
  .pd-signout-btn:hover { background: rgba(255,75,75,0.10); color: #ff6b6b; border-color: rgba(255,75,75,0.30); }
  .pd-signout-btn:focus-visible { outline: 2px solid #00dbe9; outline-offset: 2px; }

  /* ── Mobile Top Nav ── */
  .pd-topnav {
    display: flex; position: fixed; top: 0; width: 100%; z-index: 50;
    height: 4rem;
    background: rgba(5,20,36,0.40);
    backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
    border-bottom: 1px solid rgba(67,70,86,0.15);
    align-items: center; justify-content: space-between;
    padding: 0 1.25rem; box-sizing: border-box;
  }
  @media (min-width: 768px) { .pd-topnav { display: none; } }

  /* ── Main ── */
  .pd-main {
    min-height: 100vh;
    padding-top: 5.5rem;
    padding-bottom: 6rem;
    padding-left: 1.25rem;
    padding-right: 1.25rem;
    position: relative; z-index: 10;
    box-sizing: border-box;
  }
  @media (min-width: 768px) {
    .pd-main {
      margin-left: 256px;
      padding-top: 3rem;
      padding-bottom: 4rem;
      padding-left: 4rem;
      padding-right: 4rem;
    }
  }
  .pd-inner { max-width: 1280px; margin: 0 auto; }

  /* ── Welcome ── */
  .pd-welcome-row {
    display: flex; flex-direction: column; gap: 1.5rem;
    margin-bottom: 3rem;
  }
  @media (min-width: 768px) {
    .pd-welcome-row { flex-direction: row; align-items: flex-end; justify-content: space-between; }
  }
  .pd-greeting {
    font-family: var(--font-montserrat), sans-serif;
    font-size: clamp(2rem,8vw,4rem); font-weight: 800;
    line-height: 1.1; letter-spacing: -.02em;
    color: #d4e4fa; margin-bottom: .5rem;
  }
  .pd-subtitle {
    font-family: var(--font-inter), sans-serif;
    font-size: 1.125rem; color: #c3c5d9;
    line-height: 1.6; max-width: 32rem;
  }
  .pd-quick-btn {
    display: inline-flex; align-items: center; gap: .5rem;
    background: #0052ff; color: #fff;
    padding: .875rem 1.75rem; border-radius: 9999px;
    border: none; cursor: pointer;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; font-weight: 600;
    letter-spacing: .1em; text-transform: uppercase;
    box-shadow: 0 0 20px rgba(0,82,255,0.40);
    text-decoration: none;
    transition: transform .15s, filter .15s;
    white-space: nowrap; flex-shrink: 0;
  }
  .pd-quick-btn:hover { transform: scale(1.05); filter: brightness(1.1); }
  .pd-quick-btn:active { transform: scale(0.97); }
  .pd-quick-btn:focus-visible { outline: 2px solid #00dbe9; outline-offset: 2px; }

  /* ── Bento grid ── */
  .pd-bento {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.5rem;
    margin-bottom: 4rem;
  }
  @media (min-width: 768px) { .pd-bento { grid-template-columns: repeat(3, 1fr); } }
  @media (min-width: 1024px) { .pd-bento { grid-template-columns: repeat(4, 1fr); } }

  .pd-tile {
    background: rgba(18,33,49,0.40);
    backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
    border-top: 1px solid rgba(183,196,255,0.15);
    border-left: 1px solid rgba(183,196,255,0.10);
    border-right: 1px solid rgba(183,196,255,0.05);
    border-bottom: 1px solid rgba(183,196,255,0.05);
    border-radius: 1rem; padding: 2rem;
    text-decoration: none; color: inherit;
    display: block; position: relative; overflow: hidden;
    transition: background .3s, border-top-color .3s, box-shadow .3s, transform .3s;
    cursor: pointer;
  }
  .pd-tile:not(.pd-tile-full):hover {
    background: rgba(18,33,49,0.60);
    border-top-color: rgba(0,219,233,0.30);
    box-shadow: 0 0 30px rgba(0,82,255,0.15);
    transform: translateY(-4px);
  }
  .pd-tile:focus-visible { outline: 2px solid #00dbe9; outline-offset: 3px; }

  .pd-tile-glow {
    position: absolute; top: -3rem; right: -3rem;
    width: 12rem; height: 12rem; border-radius: 9999px;
    background: rgba(183,196,255,0.10); filter: blur(40px);
    transition: background .3s; pointer-events: none;
  }
  .pd-tile:hover .pd-tile-glow { background: rgba(183,196,255,0.20); }

  .pd-tile-lg { grid-column: span 1; }
  @media (min-width: 768px) { .pd-tile-lg { grid-column: span 2; } }

  .pd-tile-full {
    grid-column: 1 / -1;
    display: flex; flex-direction: column; gap: 1.5rem;
    opacity: .75; border-style: dashed !important;
    border-color: rgba(67,70,86,1) !important;
  }
  @media (min-width: 768px) { .pd-tile-full { flex-direction: row; align-items: center; } }
  .pd-tile-full:hover { opacity: 1; filter: none; transform: none !important; box-shadow: none !important; border-top-color: rgba(67,70,86,1) !important; }

  .pd-tile-icon {
    width: 3.5rem; height: 3.5rem; border-radius: .75rem;
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 1.5rem; flex-shrink: 0;
  }
  .pd-tile-title {
    font-family: var(--font-montserrat), sans-serif;
    font-size: 1.5rem; font-weight: 600;
    color: #d4e4fa; margin-bottom: .5rem;
  }
  .pd-tile-body {
    font-family: var(--font-inter), sans-serif;
    font-size: 1rem; color: #c3c5d9;
    line-height: 1.5; margin-bottom: 2rem; max-width: 20rem;
  }
  .pd-tile-cta {
    display: flex; align-items: center; gap: .5rem;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; font-weight: 700;
    letter-spacing: .1em; text-transform: uppercase;
    color: #b7c4ff;
  }
  .pd-tile-arrow { transition: transform .2s; }
  .pd-tile:hover .pd-tile-arrow { transform: translateX(4px); }

  .pd-coming-badge {
    display: inline-flex; align-items: center;
    background: rgba(183,196,255,0.20); color: #b7c4ff;
    padding: .25rem .75rem; border-radius: 9999px;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .625rem; font-weight: 600;
    letter-spacing: .1em; text-transform: uppercase;
    border: 1px solid rgba(183,196,255,0.30);
  }

  /* ── Próximos partidos ── */
  .pd-section-header {
    display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 2rem;
  }
  .pd-section-title {
    display: flex; align-items: center; gap: .75rem;
    font-family: var(--font-montserrat), sans-serif;
    font-size: 1.5rem; font-weight: 600; color: #d4e4fa;
  }
  .pd-matches-list { display: flex; flex-direction: column; gap: 1rem; margin-bottom: 6rem; }

  .pd-match-card {
    background: rgba(18,33,49,0.40);
    backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
    border-top: 1px solid rgba(183,196,255,0.15);
    border-left: 1px solid rgba(183,196,255,0.10);
    border-right: 1px solid rgba(183,196,255,0.05);
    border-bottom: 1px solid rgba(183,196,255,0.05);
    border-radius: .75rem; padding: 1.5rem;
    display: flex; flex-direction: column; gap: 1rem;
    transition: transform .3s, border-top-color .3s;
  }
  @media (min-width: 768px) { .pd-match-card { flex-direction: row; align-items: center; gap: 1.5rem; } }
  .pd-match-card:hover { transform: translateY(-4px); border-top-color: rgba(0,219,233,0.30); }

  .pd-match-date { min-width: 140px; flex-shrink: 0; }
  .pd-match-day {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; font-weight: 600;
    letter-spacing: .1em; text-transform: uppercase;
    color: #b7c4ff; margin-bottom: .25rem;
  }
  .pd-match-day.pd-today { color: #00dbe9; }
  .pd-match-time {
    font-family: var(--font-montserrat), sans-serif;
    font-size: 1.5rem; font-weight: 700; color: #d4e4fa;
  }
  .pd-match-divider {
    display: none; width: 1px; height: 3rem;
    background: rgba(67,70,86,0.30);
  }
  @media (min-width: 768px) { .pd-match-divider { display: block; } }

  .pd-match-info { flex: 1; }
  .pd-match-name {
    font-family: var(--font-montserrat), sans-serif;
    font-size: 1.125rem; font-weight: 700;
    color: #d4e4fa; margin-bottom: .5rem;
  }
  .pd-match-meta {
    display: flex; flex-wrap: wrap; align-items: center; gap: 1rem;
    font-family: var(--font-inter), sans-serif;
    font-size: .875rem; color: #c3c5d9;
  }
  .pd-match-meta-item { display: flex; align-items: center; gap: .25rem; }

  .pd-detail-btn {
    display: inline-flex; align-items: center;
    padding: .625rem 1.5rem; border-radius: .5rem;
    border: 1px solid rgba(183,196,255,0.30);
    background: transparent; color: #b7c4ff;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; font-weight: 600;
    letter-spacing: .1em; text-transform: uppercase;
    cursor: pointer; text-decoration: none;
    transition: background .2s, color .2s;
    min-height: 44px; white-space: nowrap;
    flex-shrink: 0;
  }
  .pd-detail-btn:hover { background: #b7c4ff; color: #001452; }
  .pd-detail-btn:focus-visible { outline: 2px solid #00dbe9; outline-offset: 2px; }

  .pd-empty-matches {
    background: rgba(18,33,49,0.40);
    backdrop-filter: blur(16px);
    border: 1px dashed rgba(183,196,255,0.20);
    border-radius: .75rem; padding: 3rem; text-align: center;
    color: #c3c5d9; font-family: var(--font-inter), sans-serif;
  }

  /* ── Footer ── */
  .pd-footer {
    background: #010f1f;
    border-top: 1px solid rgba(67,70,86,0.05);
    padding: 3rem 1.25rem;
    box-sizing: border-box;
  }
  @media (min-width: 768px) { .pd-footer { margin-left: 256px; padding: 3rem 4rem; } }
  .pd-footer-inner {
    display: flex; flex-direction: column; gap: 2rem;
    align-items: center; max-width: 1280px; margin: 0 auto;
  }
  @media (min-width: 768px) { .pd-footer-inner { flex-direction: row; justify-content: space-between; } }
  .pd-footer-brand { font-family: var(--font-montserrat), sans-serif; font-size: 1.5rem; font-weight: 700; color: #b7c4ff; }
  .pd-footer-copy { font-family: var(--font-inter), sans-serif; font-size: .875rem; color: #c3c5d9; margin-top: .5rem; }
  .pd-footer-links { display: flex; gap: 2rem; }
  .pd-footer-links a {
    font-family: var(--font-inter), sans-serif; font-size: 1rem;
    color: #c3c5d9; text-decoration: none; opacity: .80;
    transition: color .15s, opacity .15s;
  }
  .pd-footer-links a:hover { color: #00dbe9; opacity: 1; }
  .pd-footer-links a:focus-visible { outline: 2px solid #00dbe9; outline-offset: 2px; border-radius: .25rem; }

  /* ── Mobile Bottom Nav ── */
  .pd-bottomnav {
    display: flex; position: fixed; bottom: 0; width: 100%; z-index: 50;
    background: rgba(18,33,49,0.80);
    backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
    border-top: 1px solid rgba(67,70,86,0.10);
    justify-content: space-around; padding: .75rem .5rem;
    box-sizing: border-box;
  }
  @media (min-width: 768px) { .pd-bottomnav { display: none; } }
  .pd-bottomnav a {
    display: flex; flex-direction: column; align-items: center; gap: .25rem;
    color: #c3c5d9; text-decoration: none;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .625rem; font-weight: 600;
    letter-spacing: .05em; text-transform: uppercase;
    transition: color .15s; min-width: 60px;
  }
  .pd-bottomnav a.pd-bnav-active { color: #b7c4ff; }
  .pd-bottomnav a:hover { color: #b7c4ff; }

  /* ── Reduced motion ── */
  @media (prefers-reduced-motion: reduce) {
    .pd-tile, .pd-match-card, .pd-quick-btn, .pd-nav-item { transition: none !important; }
  }
`

export default async function JugadorPage({
  searchParams: _searchParams,
}: {
  searchParams: Promise<{ onboarding?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const profile = await prisma.profile.findUnique({
    where: { id: user.id },
    select: { id: true, fullName: true, nickname: true, avatarUrl: true, role: true, courtPosition: true, playerLevel: true },
  })

  if (!profile) redirect('/login')
  if (profile.role !== 'player') redirect('/dashboard')

  const isComplete = !!(profile.nickname && profile.courtPosition && profile.playerLevel)
  if (!isComplete) redirect('/jugador/onboarding')

  const upcomingBookings = await prisma.booking.findMany({
    where: {
      playerId: user.id,
      status: { not: 'cancelled' },
      startTime: { gte: new Date() },
    },
    orderBy: { startTime: 'asc' },
    take: 5,
    select: {
      id: true,
      startTime: true,
      court: { select: { name: true } },
      club: { select: { name: true, address: true } },
    },
  })

  const firstName = profile.nickname ?? profile.fullName?.split(' ')[0] ?? 'Jugador'
  const displayName = profile.fullName ?? profile.nickname ?? 'Jugador'
  const initials = displayName.split(' ').slice(0, 2).map((w: string) => w[0] ?? '').join('').toUpperCase()

  const argDate = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Argentina/Buenos_Aires' }))
  const hour = argDate.getHours()
  const greetingWord = hour < 12 ? 'Buenos días' : hour < 20 ? 'Buenas tardes' : 'Buenas noches'
  const greetingEmoji = hour < 12 ? '☀️' : hour < 20 ? '🎾' : '🌙'

  return (
    <div className="pd-root">
      <style dangerouslySetInnerHTML={{ __html: pdCss }} />
      <div className="pd-bg-mesh" aria-hidden="true" />

      {/* ── SIDEBAR (desktop) ── */}
      <nav className="pd-sidebar" aria-label="Navegación principal">
        <div>
          <Link href="/" className="pd-sidebar-brand">Ajpadelclub</Link>
          <p className="pd-sidebar-sublabel">Player Terminal</p>
        </div>

        <ul className="pd-nav-list" role="list">
          <li>
            <a href="/jugador" className="pd-nav-item pd-nav-active" aria-current="page">
              <SquaresFour size={20} weight="fill" aria-hidden="true" />
              <span>Dashboard</span>
            </a>
          </li>
          <li>
            <a href="/clubes" className="pd-nav-item">
              <Buildings size={20} aria-hidden="true" />
              <span>Clubs</span>
            </a>
          </li>
          <li>
            <a href="/jugador/reservas" className="pd-nav-item">
              <CalendarBlank size={20} aria-hidden="true" />
              <span>Bookings</span>
            </a>
          </li>
          <li>
            <a href="#" className="pd-nav-item">
              <Users size={20} aria-hidden="true" />
              <span>Leagues</span>
            </a>
          </li>
          <li>
            <a href="#" className="pd-nav-item">
              <CurrencyDollar size={20} aria-hidden="true" />
              <span>Financials</span>
            </a>
          </li>
          <li>
            <a href="/profile" className="pd-nav-item">
              <Gear size={20} aria-hidden="true" />
              <span>Settings</span>
            </a>
          </li>
        </ul>

        <div className="pd-sidebar-bottom">
          <div className="pd-user-row">
            <div className="pd-avatar pd-avatar-lg">
              {profile.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatarUrl}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <span>{initials}</span>
              )}
            </div>
            <div>
              <p className="pd-user-name">{firstName}</p>
              <p className="pd-user-badge">Elite Member</p>
            </div>
          </div>
          <form action="/api/auth/signout" method="POST">
            <button type="submit" className="pd-signout-btn">
              <SignOut size={16} aria-hidden="true" />
              <span>Cerrar Sesión</span>
            </button>
          </form>
        </div>
      </nav>

      {/* ── MOBILE TOP NAV ── */}
      <header className="pd-topnav" role="banner">
        <Link
          href="/"
          style={{
            fontFamily: 'var(--font-montserrat)',
            fontSize: '1.25rem', fontWeight: 700,
            color: '#b7c4ff', textDecoration: 'none',
          }}
        >
          Ajpadelclub
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#b7c4ff', padding: '.25rem', display: 'flex', alignItems: 'center', minHeight: '44px', minWidth: '44px', justifyContent: 'center' }}
            aria-label="Notificaciones"
          >
            <Bell size={22} aria-hidden="true" />
          </button>
          <div className="pd-avatar pd-avatar-sm">
            {profile.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.avatarUrl}
                alt={displayName}
                referrerPolicy="no-referrer"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>
        </div>
      </header>

      {/* ── MAIN ── */}
      <main className="pd-main">
        <div className="pd-inner">

          {/* Welcome */}
          <div className="pd-welcome-row">
            <div>
              <h1 className="pd-greeting">
                {greetingWord}, {firstName}!{' '}
                <span style={{ display: 'inline-block' }} aria-hidden="true">{greetingEmoji}</span>
              </h1>
              <p className="pd-subtitle">
                Bienvenido a tu panel de alto rendimiento. ¿Qué pista vamos a conquistar hoy?
              </p>
            </div>
            <Link href="/clubes" className="pd-quick-btn">
              <span style={{ fontSize: '1.25rem', lineHeight: 1, marginTop: '-2px' }} aria-hidden="true">+</span>
              <span>Reserva Rápida</span>
            </Link>
          </div>

          {/* ── Bento tiles ── */}
          <div className="pd-bento" role="list" aria-label="Accesos rápidos">

            {/* Mis reservas — 2-col wide */}
            <Link href="/jugador/reservas" className="pd-tile pd-tile-lg" role="listitem">
              <div className="pd-tile-glow" aria-hidden="true" />
              <div
                className="pd-tile-icon"
                style={{ background: 'rgba(183,196,255,0.20)' }}
              >
                <CalendarCheck
                  size={28}
                  color="#b7c4ff"
                  style={{ filter: 'drop-shadow(0 0 8px rgba(0,219,233,0.60))' }}
                  aria-hidden="true"
                />
              </div>
              <h3 className="pd-tile-title">Mis reservas</h3>
              <p className="pd-tile-body">
                Ver y gestionar tus reservas activas en tiempo real. Optimiza tu calendario de juego.
              </p>
              <div className="pd-tile-cta">
                <span>Gestionar ahora</span>
                <ArrowRight size={16} className="pd-tile-arrow" aria-hidden="true" />
              </div>
            </Link>

            {/* Ver clubes */}
            <Link
              href="/clubes"
              className="pd-tile"
              role="listitem"
              style={{ borderLeft: '4px solid #00dbe9' }}
            >
              <div className="pd-tile-icon" style={{ background: 'rgba(0,219,233,0.20)' }}>
                <MapPin size={28} color="#00dbe9" aria-hidden="true" />
              </div>
              <h3 className="pd-tile-title">Ver clubes</h3>
              <p className="pd-tile-body">
                Explorá y reservá en los mejores centros premium de la red.
              </p>
            </Link>

            {/* Mi perfil */}
            <Link href="/profile" className="pd-tile" role="listitem">
              <div className="pd-tile-icon" style={{ background: 'rgba(193,198,219,0.20)' }}>
                <UserCircle size={28} color="#c1c6db" aria-hidden="true" />
              </div>
              <h3 className="pd-tile-title">Mi perfil</h3>
              <p className="pd-tile-body">
                Editá tus datos técnicos y preferencias de juego.
              </p>
            </Link>

            {/* Partidos abiertos — full width, coming soon */}
            <div
              className="pd-tile pd-tile-full"
              role="listitem"
              aria-label="Partidos abiertos — Próximamente"
            >
              <div
                style={{
                  width: '5rem', height: '5rem', borderRadius: '9999px',
                  background: 'rgba(39,54,71,1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Lightning size={36} color="#c3c5d9" aria-hidden="true" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '.75rem', marginBottom: '.5rem' }}>
                  <h3 className="pd-tile-title" style={{ margin: 0 }}>Partidos abiertos</h3>
                  <span className="pd-coming-badge">Próximamente</span>
                </div>
                <p className="pd-tile-body" style={{ marginBottom: 0 }}>
                  Encontrá rivales de tu nivel y unite a partidos competitivos en cualquier momento.
                  Nuestra IA de matchmaking te conectará con los mejores.
                </p>
              </div>
            </div>
          </div>

          {/* ── Próximos Partidos ── */}
          <section aria-label="Próximos partidos">
            <div className="pd-section-header">
              <h2 className="pd-section-title">
                <TennisBall size={24} color="#b7c4ff" aria-hidden="true" />
                Próximos Partidos
              </h2>
              <Link
                href="/jugador/reservas"
                style={{
                  fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
                  fontSize: '.75rem', fontWeight: 600,
                  letterSpacing: '.1em', textTransform: 'uppercase',
                  color: '#b7c4ff', textDecoration: 'none',
                  transition: 'color .15s',
                }}
              >
                Ver Historial
              </Link>
            </div>

            {upcomingBookings.length === 0 ? (
              <div className="pd-empty-matches">
                <CalendarBlank size={40} color="#c3c5d9" style={{ margin: '0 auto 1rem', display: 'block' }} aria-hidden="true" />
                <p style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 600, fontSize: '1.125rem', color: '#d4e4fa', marginBottom: '.5rem' }}>
                  Sin partidos agendados
                </p>
                <p style={{ fontSize: '1rem', marginBottom: '1.5rem' }}>
                  Reservá tu próxima cancha y aparecerá aquí.
                </p>
                <Link href="/clubes" className="pd-detail-btn">
                  Buscar canchas
                </Link>
              </div>
            ) : (
              <div className="pd-matches-list">
                {upcomingBookings.map(booking => {
                  const { dateLabel, timeLabel, isToday } = formatMatchDate(booking.startTime)
                  return (
                    <div key={booking.id} className="pd-match-card">
                      <div className="pd-match-date">
                        <p className={`pd-match-day${isToday ? ' pd-today' : ''}`}>{dateLabel}</p>
                        <p className="pd-match-time">{timeLabel}</p>
                      </div>
                      <div className="pd-match-divider" aria-hidden="true" />
                      <div className="pd-match-info">
                        <p className="pd-match-name">
                          {booking.court.name} — {booking.club.name}
                        </p>
                        {booking.club.address && (
                          <div className="pd-match-meta">
                            <span className="pd-match-meta-item">
                              <MapPin size={14} aria-hidden="true" />
                              {booking.club.address}
                            </span>
                          </div>
                        )}
                      </div>
                      <Link href="/jugador/reservas" className="pd-detail-btn">
                        Ver detalles
                      </Link>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* ── FOOTER ── */}
      <footer className="pd-footer" role="contentinfo">
        <div className="pd-footer-inner">
          <div>
            <p className="pd-footer-brand">Ajpadelclub</p>
            <p className="pd-footer-copy">© {new Date().getFullYear()} Ajpadelclub. Hecho para el alto rendimiento.</p>
          </div>
          <nav className="pd-footer-links" aria-label="Footer">
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
            <a href="#">Support</a>
            <a href="#">API</a>
          </nav>
        </div>
      </footer>

      {/* ── MOBILE BOTTOM NAV ── */}
      <nav className="pd-bottomnav" aria-label="Navegación móvil">
        <a href="/jugador" className="pd-bnav-active" aria-current="page">
          <SquaresFour size={22} weight="fill" aria-hidden="true" />
          <span>Inicio</span>
        </a>
        <a href="/jugador/reservas">
          <CalendarBlank size={22} aria-hidden="true" />
          <span>Reservas</span>
        </a>
        <a href="/clubes">
          <Buildings size={22} aria-hidden="true" />
          <span>Clubes</span>
        </a>
        <a href="/profile">
          <UserCircle size={22} aria-hidden="true" />
          <span>Perfil</span>
        </a>
      </nav>
    </div>
  )
}
