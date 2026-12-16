import Link from 'next/link'
import { prisma } from '@/lib/db/prisma'
import { createClient } from '@/lib/supabase/server'
import { ClubDirectory } from './ClubDirectory'
import { NavScrollEffect } from '@/components/ui/NavScrollEffect'
import { BrandMark } from '@/components/ui/BrandMark'
import { BrandWordmark } from '@/components/ui/BrandWordmark'
import type { ClubCardData } from './ClubCard'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Clubes de Pádel',
  description: 'Buscá los mejores clubes de pádel. Reservá tu cancha en tiempo real, sin llamadas ni esperas.',
}

const TZ_OFFSET = '-03:00'

const cdCss = `
  /* ── Club Directory · Luminous Velocity ── */
  .cd-root {
    background: #051424; color: #d4e4fa;
    min-height: 100vh; overflow-x: hidden;
    font-family: var(--font-montserrat), sans-serif;
  }
  .cd-bg-mesh {
    position: fixed; top: 0; left: 0; width: 100%; height: 100%;
    z-index: 0; pointer-events: none;
    background:
      radial-gradient(circle at 20% 30%, rgba(0,82,255,0.12) 0%, transparent 50%),
      radial-gradient(circle at 80% 70%, rgba(0,219,233,0.08) 0%, transparent 50%);
  }

  /* ── Navbar ── */
  .cd-nav {
    position: fixed; top: 0; width: 100%; z-index: 50;
    display: flex; justify-content: space-between; align-items: center;
    padding: 0 64px; height: 80px;
    background: rgba(5,20,36,0.40);
    backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
    border-bottom: 1px solid rgba(67,70,86,0.15);
    transition: background .3s, box-shadow .3s;
  }
  .cd-nav.cd-scrolled { background: rgba(5,20,36,0.85); box-shadow: 0 4px 32px rgba(0,0,0,0.40); }
  @media (max-width: 767px) { .cd-nav { padding: 0 20px; } }

  .cd-logo {
    font-family: var(--font-montserrat),sans-serif;
    font-size: 1.5rem; font-weight: 700; color: #b7c4ff;
    text-decoration: none; letter-spacing: -.02em;
    display: inline-flex; align-items: center; gap: .5rem;
  }

  .cd-nav-links { display: none; gap: 2rem; align-items: center; }
  @media (min-width: 768px) { .cd-nav-links { display: flex; } }
  .cd-nav-links a {
    font-size: 1rem; color: #c3c5d9; text-decoration: none;
    font-family: var(--font-montserrat),sans-serif; transition: color .15s;
  }
  .cd-nav-links a:hover { color: #b7c4ff; }
  .cd-nav-links a.cd-active {
    color: #b7c4ff; font-weight: 700;
    border-bottom: 2px solid #b7c4ff; padding-bottom: 4px;
  }

  .cd-nav-right { display: flex; align-items: center; gap: 1.5rem; }
  .cd-search-wrap {
    display: none; position: relative;
  }
  @media (min-width: 1024px) { .cd-search-wrap { display: block; } }
  .cd-search-input {
    background: rgba(18,33,49,0.50);
    border: 1px solid rgba(67,70,86,0.30);
    border-radius: 9999px; padding: .5rem 3rem .5rem 1.5rem;
    width: 16rem; color: #d4e4fa; outline: none;
    font-family: var(--font-inter),sans-serif; font-size: .875rem;
    transition: border-color .2s;
  }
  .cd-search-input:focus { border-color: #b7c4ff; }
  .cd-search-input::placeholder { color: rgba(195,197,217,0.50); }
  .cd-search-icon { position: absolute; right: 1rem; top: 50%; transform: translateY(-50%); color: #c3c5d9; pointer-events: none; }

  .cd-icon-btn {
    background: transparent; border: none; cursor: pointer;
    color: #b7c4ff; padding: .5rem; border-radius: 9999px;
    display: inline-flex; align-items: center; justify-content: center;
    transition: background .2s; min-height: 44px; min-width: 44px;
  }
  .cd-icon-btn:hover { background: rgba(183,196,255,0.10); }
  .cd-icon-btn:focus-visible { outline: 2px solid #00dbe9; outline-offset: 2px; }

  /* ── Main content ── */
  .cd-main {
    position: relative; z-index: 1;
    padding-top: 8rem; padding-bottom: 6rem;
    max-width: 1280px; margin: 0 auto;
    padding-left: 64px; padding-right: 64px;
    box-sizing: border-box;
  }
  @media (max-width: 767px) { .cd-main { padding-left: 20px; padding-right: 20px; } }

  /* ── Club cards ── */
  .cd-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
  @media (min-width: 768px) { .cd-grid { grid-template-columns: repeat(2,1fr); } }
  @media (min-width: 1024px) { .cd-grid { grid-template-columns: repeat(3,1fr); } }

  .cd-card {
    background: rgba(39,54,71,0.40);
    backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(183,196,255,0.15);
    border-radius: 1.5rem; overflow: hidden;
    cursor: pointer;
    transition: transform .3s cubic-bezier(.4,0,.2,1), border-color .3s, box-shadow .3s;
  }
  .cd-card:hover {
    transform: translateY(-8px);
    border-color: rgba(0,82,255,0.40);
    box-shadow: 0 0 25px rgba(0,82,255,0.20);
  }
  .cd-card:focus-visible {
    outline: 2px solid #00dbe9; outline-offset: 3px;
    transform: translateY(-4px);
  }

  .cd-suggest {
    background: transparent;
    border: 1px dashed rgba(183,196,255,0.30);
    border-radius: 1.5rem;
    transition: background .3s;
  }
  .cd-suggest:hover { background: rgba(183,196,255,0.05); }

  /* ── Cover image ── */
  .cd-cover {
    position: relative; overflow: hidden; aspect-ratio: 16/10;
  }
  .cd-cover-img {
    width: 100%; height: 100%;
    display: block;
    transition: transform .7s cubic-bezier(.4,0,.2,1);
  }
  .cd-card:hover .cd-cover-img { transform: scale(1.10); }
  .cd-cover-grad {
    position: absolute; inset: 0;
    background: linear-gradient(to top, #051424 0%, transparent 60%);
    opacity: .60;
  }

  /* ── Footer ── */
  .cd-footer {
    width: 100%; padding: 3rem 0;
    background: #010f1f;
    border-top: 1px solid rgba(67,70,86,0.05);
    position: relative; z-index: 1;
  }
  .cd-footer-inner {
    display: flex; flex-direction: column; gap: 2rem;
    align-items: center;
    max-width: 1280px; margin: 0 auto;
    padding: 0 64px; box-sizing: border-box;
  }
  @media (min-width: 768px) {
    .cd-footer-inner { flex-direction: row; justify-content: space-between; }
  }
  @media (max-width: 767px) { .cd-footer-inner { padding: 0 20px; } }
  .cd-footer-brand { font-family: var(--font-montserrat),sans-serif; font-size: 1.5rem; font-weight: 700; color: #b7c4ff; }
  .cd-footer-copy { font-family: var(--font-inter),sans-serif; font-size: .875rem; color: #c3c5d9; margin-top: .5rem; }
  .cd-footer-links { display: flex; gap: 2rem; }
  .cd-footer-links a {
    font-family: var(--font-inter),sans-serif; font-size: 1rem;
    color: #c3c5d9; text-decoration: none;
    opacity: .80; transition: color .15s, opacity .15s;
  }
  .cd-footer-links a:hover { color: #00dbe9; opacity: 1; }
  .cd-footer-links a:focus-visible { outline: 2px solid #00dbe9; outline-offset: 2px; border-radius: .25rem; }

  /* ── Reduced motion ── */
  @media (prefers-reduced-motion: reduce) {
    .cd-card, .cd-cover-img { transition: none !important; }
  }
`

function getTodayART(): string {
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Argentina/Buenos_Aires' }))
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

async function getActiveClubs(): Promise<ClubCardData[]> {
  const today = getTodayART()
  const [y, m, d] = today.split('-').map(Number)
  const dayOfWeek = new Date(y, m - 1, d).getDay()

  // ── 1 query: clubs ────────────────────────────────────────────────────────
  const clubs = await prisma.club.findMany({
    where: { subscriptionStatus: { in: ['active', 'trial'] } },
    select: {
      id: true, name: true, slug: true, address: true, logoUrl: true, coverUrl: true,
      courts: { where: { isActive: true }, select: { id: true } },
    },
    orderBy: { name: 'asc' },
  })

  const allCourtIds = clubs.flatMap(c => c.courts.map(ct => ct.id))
  if (allCourtIds.length === 0) {
    return clubs.map(club => ({ ...club, hasAvailabilityToday: false }))
  }

  // ── 2 queries batched for ALL clubs at once (was N×2 queries in parallel) ─
  const [allSchedules, allBookings] = await Promise.all([
    prisma.courtSchedule.findMany({
      where: { courtId: { in: allCourtIds }, dayOfWeek },
    }),
    prisma.booking.findMany({
      where: {
        courtId: { in: allCourtIds },
        status: { not: 'cancelled' },
        startTime: {
          gte: new Date(`${today}T00:00:00${TZ_OFFSET}`),
          lt:  new Date(`${today}T23:59:59${TZ_OFFSET}`),
        },
      },
      select: { courtId: true, startTime: true, endTime: true },
    }),
  ])

  // ── Compute availability in-memory per court ──────────────────────────────
  const now = new Date()

  const [ty, tm, td] = today.split('-').map(Number)
  const tomorrow = new Date(ty, tm - 1, td + 1).toISOString().slice(0, 10)

  function minToDate(totalMin: number): Date {
    const h = Math.floor(totalMin / 60) % 24
    const m = totalMin % 60
    const t = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
    return new Date(`${totalMin >= 24 * 60 ? tomorrow : today}T${t}:00${TZ_OFFSET}`)
  }

  function courtHasSlot(courtId: string): boolean {
    const schedules = allSchedules.filter(s => s.courtId === courtId)
    const bookings  = allBookings.filter(b => b.courtId === courtId)
    for (const sched of schedules) {
      const [openH, openM]   = sched.openTime.split(':').map(Number)
      const [closeH, closeM] = sched.closeTime.split(':').map(Number)
      const slotMin  = sched.slotDuration
      const openMin  = openH * 60 + openM
      let closeMin   = closeH * 60 + closeM
      // Handle midnight-crossing schedules (e.g. open 08:00, close 01:00 next day)
      if (closeMin <= openMin) closeMin += 24 * 60

      let curMin = openMin
      while (curMin + slotMin <= closeMin) {
        const slotStart = minToDate(curMin)
        if (slotStart > now) {
          const slotEnd = minToDate(curMin + slotMin)
          const taken = bookings.some(b => new Date(b.startTime) < slotEnd && new Date(b.endTime) > slotStart)
          if (!taken) return true
        }
        curMin += slotMin
      }
    }
    return false
  }

  return clubs.map(club => ({
    ...club,
    hasAvailabilityToday: club.courts.some(ct => courtHasSlot(ct.id)),
  }))
}

export default async function ClubesPage() {
  const clubs = await getActiveClubs()

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  let isPlayer = false
  if (user) {
    const profile = await prisma.profile.findUnique({
      where: { id: user.id },
      select: { role: true },
    })
    isPlayer = profile?.role === 'player'
  }

  return (
    <div className="cd-root">
      <style dangerouslySetInnerHTML={{ __html: cdCss }} />
      <div className="cd-bg-mesh" aria-hidden="true" />

      {/* ── NAVBAR ── */}
      <header className="cd-nav" id="cd-header" role="banner">
        <div style={{ display: 'flex', alignItems: 'center', gap: '3rem' }}>
          <Link href="/" className="cd-logo"><BrandMark size={38} color="#c8d4ff" /><BrandWordmark size={19} color="#c8d4ff" /></Link>
          <nav className="cd-nav-links" aria-label="Navegación principal">
            <a href="/clubes" className="cd-active">Clubes</a>
            <a href="#">Reservas</a>
            <a href="#">Ligas</a>
            <a href="#">Jugadores</a>
          </nav>
        </div>

        <div className="cd-nav-right">
          <div className="cd-search-wrap">
            <input
              type="search"
              className="cd-search-input"
              placeholder="Buscar clubes..."
              aria-label="Buscar clubes en el header"
            />
            <span className="cd-search-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
            </span>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="cd-icon-btn" aria-label="Notificaciones">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
            </button>
            <Link href={user ? '/auth/home' : '/login'} className="cd-icon-btn" aria-label="Mi cuenta">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
            </Link>
          </div>
        </div>
      </header>

      {/* ── MAIN ── */}
      <main className="cd-main" id="cd-main">
        <ClubDirectory clubs={clubs} isPlayer={isPlayer} />
      </main>

      {/* ── FOOTER ── */}
      <footer className="cd-footer" role="contentinfo">
        <div className="cd-footer-inner">
          <div>
            <p className="cd-footer-brand">AJ Padel Club</p>
            <p className="cd-footer-copy">© {new Date().getFullYear()} AJ Padel Club. Hecho para el alto rendimiento.</p>
          </div>
          <nav className="cd-footer-links" aria-label="Footer">
            <a href="#">Privacidad</a>
            <a href="#">Términos</a>
            <a href="#">Soporte</a>
            <a href="#">API</a>
          </nav>
        </div>
      </footer>

      <NavScrollEffect headerId="cd-header" scrolledClass="cd-scrolled" />
    </div>
  )
}
