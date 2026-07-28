import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'

export const metadata = {
  title: 'Mis reservas — AJ Padel Club',
  description: 'Consultá el historial y estado de todas tus reservas de pádel.',
}
import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/db/prisma'
import { canCancel } from '@/lib/booking/rules'
import { CancelBookingBtn } from './CancelBookingBtn'
import {
  SquaresFour, CalendarBlank, Buildings, UserCircle,
  Plus, Eye, CalendarCheck, SignOut,
} from '@phosphor-icons/react/dist/ssr'
import { PlayerSidebar } from '@/components/features/player/PlayerSidebar'

export const dynamic = 'force-dynamic'

function fmtDateLabel(d: Date) {
  return d.toLocaleDateString('es-AR', {
    weekday: 'long', day: '2-digit', month: 'long',
  }).toUpperCase()
}
function fmtTime(d: Date) {
  return d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false })
}
function fmtShort(d: Date) {
  return d.toLocaleDateString('es-AR', { day: '2-digit', month: 'long', year: 'numeric' })
}

const css = `
/* ── Mis Reservas · Luminous Velocity ── */
.mr-root {
  background: #051424; color: #d4e4fa;
  min-height: 100vh;
  font-family: var(--font-montserrat), sans-serif;
  overflow-x: hidden;
}
.mr-mesh {
  position: fixed; inset: 0; z-index: 0; pointer-events: none;
  background:
    radial-gradient(circle at 80% 10%, rgba(0,82,255,.10) 0%, transparent 50%),
    radial-gradient(circle at 10% 80%, rgba(0,219,233,.06) 0%, transparent 50%);
}

/* ── Mobile Top Nav ── */
.mr-topnav {
  display: flex; position: sticky; top: 0; width: 100%; z-index: 50;
  height: 4rem;
  background: rgba(5,20,36,.88);
  backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(67,70,86,.15);
  align-items: center; justify-content: space-between;
  padding: 0 1.25rem; box-sizing: border-box;
}
@media(min-width:768px){ .mr-topnav{ display:none; } }

/* ── Main ── */
.mr-main {
  min-height: 100vh;
  padding: 1.5rem 1.25rem 7rem;
  position: relative; z-index: 10; box-sizing: border-box;
}
@media(min-width:768px){
  .mr-main{ margin-left:256px; padding: 3.5rem 4rem 5rem; }
}
.mr-inner { max-width: 1280px; margin: 0 auto; }

/* ── Page header ── */
.mr-header {
  display: flex; flex-direction: column; gap: 1.5rem;
  margin-bottom: 3rem;
}
@media(min-width:768px){
  .mr-header{ flex-direction:row; align-items:flex-end; justify-content:space-between; }
}
.mr-title {
  font-size: clamp(2rem,6vw,2.75rem); font-weight: 700;
  line-height: 1.1; color: #d4e4fa;
  letter-spacing: -.01em; margin: 0;
}
.mr-subtitle { font-size: 1rem; color: #c3c5d9; margin: .5rem 0 0; }
.mr-subtitle b { color: #00dbe9; }

.mr-cta {
  display: inline-flex; align-items: center; gap: .5rem;
  background: #0052ff; color: #fff;
  padding: .875rem 1.5rem; border-radius: .5rem;
  font-size: .875rem; font-weight: 700;
  box-shadow: 0 0 24px rgba(0,82,255,.40);
  text-decoration: none; white-space: nowrap; align-self: flex-start;
  transition: transform .15s, filter .15s;
}
.mr-cta:hover { transform: scale(1.04); filter: brightness(1.1); }
.mr-cta:active { transform: scale(.97); }
.mr-cta:focus-visible { outline: 2px solid #00dbe9; outline-offset: 2px; }

/* ── Section label ── */
.mr-section-lbl {
  font-size: .75rem; font-weight: 600;
  letter-spacing: .2em; text-transform: uppercase;
  color: #00dbe9; margin: 0 0 1.5rem;
  font-family: var(--font-inter), sans-serif;
}

/* ── Booking card ── */
.mr-card {
  position: relative;
  background: rgba(18,33,49,.50);
  backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(183,196,255,.10);
  border-top: 1px solid rgba(183,196,255,.20);
  border-radius: 1rem; overflow: hidden;
  min-height: 300px;
  transition: transform .3s, box-shadow .3s, border-top-color .3s;
}
@media(min-width:768px){
  .mr-card{ display:flex; flex-direction:row; min-height:auto; }
}
.mr-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 32px rgba(0,82,255,.15);
  border-top-color: rgba(0,219,233,.30);
}

/* Image panel */
.mr-card-img {
  position: absolute; inset: 0; z-index: 0;
}
@media(min-width:768px){
  .mr-card-img{ position:relative; width:260px; flex-shrink:0; height:auto; min-height:200px; }
}
.mr-card-img img, .mr-card-img-fallback {
  width: 100%; height: 100%; object-fit: cover; display: block;
}
.mr-card-img-fallback {
  background: linear-gradient(135deg, rgba(0,82,255,.35) 0%, rgba(0,219,233,.18) 100%);
}
.mr-card-scrim {
  position: absolute; inset: 0;
  background: linear-gradient(to top, rgba(5,20,36,.90) 0%, rgba(5,20,36,.55) 50%, transparent 100%);
}
@media(min-width:768px){
  .mr-card-scrim{
    background: linear-gradient(to right, rgba(5,20,36,.70) 0%, transparent 100%);
  }
}

/* Card body */
.mr-card-body {
  position: relative; z-index: 2;
  padding: 1.5rem;
  display: flex; flex-direction: column; gap: 1.25rem;
  justify-content: space-between;
  height: 100%; box-sizing: border-box;
}
@media(min-width:768px){
  .mr-card-body{ flex: 1; position: static; }
}

/* Date strip (mobile top) */
.mr-card-date-strip {
  display: flex; justify-content: space-between; align-items: center; gap: .5rem;
}
@media(min-width:768px){ .mr-card-date-strip{ display:none; } }

/* Top row (desktop) */
.mr-card-top-row {
  display: none;
}
@media(min-width:768px){
  .mr-card-top-row{
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
  }
}
.mr-card-name {
  font-size: 1.2rem; font-weight: 600; color: #d4e4fa; margin: 0 0 .25rem;
}
.mr-card-court-lbl {
  font-size: .875rem; color: #00dbe9; margin: 0;
  font-family: var(--font-inter), sans-serif;
}
.mr-card-price {
  font-size: 1.5rem; font-weight: 700; color: #d4e4fa;
  margin: .375rem 0 0; text-align: right;
}

/* Mobile title block */
.mr-card-title-mob {
  display: block;
}
@media(min-width:768px){ .mr-card-title-mob{ display:none; } }

/* Badges */
.mr-badge {
  display: inline-block; padding: .25rem .75rem; border-radius: 9999px;
  font-size: .625rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase;
  font-family: var(--font-inter), sans-serif; white-space: nowrap;
}
.mr-badge-confirmed {
  background: rgba(0,113,121,.30); color: #00dbe9;
  border: 1px solid rgba(0,219,233,.30);
}
.mr-badge-pending {
  background: rgba(65,70,88,.60); color: #c1c6db;
  border: 1px solid rgba(193,198,219,.20);
}

/* Meta grid */
.mr-card-meta {
  display: grid; grid-template-columns: 1fr 1fr; gap: 1rem 1.5rem;
}
@media(min-width:768px){ .mr-card-meta{ display:flex; flex-wrap:wrap; gap:1rem 2rem; } }

.mr-meta-item { display: flex; align-items: center; gap: .5rem; }
.mr-meta-lbl {
  font-size: .625rem; font-weight: 700;
  text-transform: uppercase; letter-spacing: .08em;
  color: #c3c5d9; margin: 0 0 .1rem;
  font-family: var(--font-inter), sans-serif;
}
.mr-meta-val {
  font-size: .875rem; font-weight: 600; color: #d4e4fa; margin: 0;
}

/* Actions */
.mr-actions {
  display: flex; flex-wrap: wrap; gap: .625rem; align-items: center;
}
.mr-btn-primary {
  flex: 1; padding: .75rem 1rem; border-radius: .5rem;
  background: #0052ff; border: none; cursor: pointer;
  color: #fff; font-size: .85rem; font-weight: 700;
  font-family: var(--font-montserrat), sans-serif;
  text-decoration: none; text-align: center;
  transition: filter .15s; box-shadow: 0 0 14px rgba(0,82,255,.30);
}
.mr-btn-primary:hover { filter: brightness(1.1); }
.mr-btn-secondary-action {
  flex: 1; padding: .75rem 1rem; border-radius: .5rem;
  background: rgba(0,219,233,.08); border: 1px solid rgba(0,219,233,.20);
  color: #00dbe9; font-size: .85rem; font-weight: 700;
  font-family: var(--font-montserrat), sans-serif;
  cursor: not-allowed; opacity: .55; text-align: center;
}
.mr-no-cancel {
  font-size: .72rem; color: rgba(195,197,217,.40);
  font-family: var(--font-inter), sans-serif;
}

/* Empty state */
.mr-empty {
  background: rgba(18,33,49,.40);
  backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
  border: 1px dashed rgba(183,196,255,.20);
  border-radius: 1rem; padding: 3rem; text-align: center;
}

/* ── History table (desktop) ── */
.mr-hist-desktop { display: none; overflow-x: auto; }
@media(min-width:768px){ .mr-hist-desktop{ display: block; } }
.mr-table {
  width: 100%; border-collapse: separate;
  border-spacing: 0 .5rem;
  font-size: .875rem;
}
.mr-table thead th {
  padding: .5rem 1.5rem;
  font-family: var(--font-inter), sans-serif;
  font-size: .625rem; font-weight: 600;
  letter-spacing: .15em; text-transform: uppercase;
  color: #c3c5d9; text-align: left;
}
.mr-table-row {
  background: rgba(18,33,49,.40);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(183,196,255,.08);
  transition: background .2s;
}
.mr-table-row:hover { background: rgba(18,33,49,.65); }
.mr-table-row td {
  padding: 1.25rem 1.5rem; color: #d4e4fa;
}
.mr-table-row td:first-child { border-radius: .75rem 0 0 .75rem; }
.mr-table-row td:last-child  { border-radius: 0 .75rem .75rem 0; }
.mr-th-name { font-weight: 700; margin: 0 0 .15rem; }
.mr-th-sub  { font-size: .75rem; color: #c3c5d9; margin: 0; }
.mr-tbl-action {
  color: rgba(0,219,233,.55); display: inline-flex;
  align-items: center; transition: color .15s;
}
.mr-tbl-action:hover { color: #00dbe9; }
.mr-badge-played {
  background: rgba(39,54,71,.70); color: #c3c5d9;
  padding: .2rem .5rem; border-radius: 4px;
  font-size: .6rem; font-weight: 700;
  text-transform: uppercase; letter-spacing: .08em;
}
.mr-badge-cancelled {
  background: rgba(147,0,10,.25); color: #ffb4ab;
  padding: .2rem .5rem; border-radius: 4px;
  font-size: .6rem; font-weight: 700;
  text-transform: uppercase; letter-spacing: .08em;
}

.mr-see-all {
  background: transparent; border: none; cursor: pointer;
  font-size: .875rem; font-weight: 700; color: #00dbe9;
  font-family: var(--font-montserrat), sans-serif; padding: 0;
}
.mr-see-all:hover { text-decoration: underline; }

/* ── History list (mobile) ── */
.mr-hist-mobile {
  display: flex; flex-direction: column; gap: .5rem;
}
@media(min-width:768px){ .mr-hist-mobile{ display:none; } }
.mr-hist-row {
  display: flex; align-items: center; gap: 1rem;
  background: rgba(18,33,49,.40);
  border: 1px solid rgba(183,196,255,.08);
  border-radius: .75rem; padding: 1rem 1.25rem;
}

/* ── FAB ── */
.mr-fab {
  display: flex; position: fixed;
  bottom: 5.5rem; right: 1.25rem;
  width: 3.5rem; height: 3.5rem;
  background: #0052ff; color: #fff;
  border-radius: 9999px;
  align-items: center; justify-content: center;
  box-shadow: 0 0 24px rgba(0,82,255,.55);
  text-decoration: none; z-index: 40;
  transition: transform .15s;
}
.mr-fab:hover { transform: scale(1.1); }
.mr-fab:active { transform: scale(.92); }
@media(min-width:768px){ .mr-fab{ display:none; } }

/* ── Bottom Nav ── */
.mr-bnav {
  display: flex; position: fixed; bottom: 0; width: 100%; z-index: 50;
  background: rgba(18,33,49,.88);
  backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
  border-top: 1px solid rgba(67,70,86,.10);
  justify-content: space-around; padding: .75rem .5rem;
  box-sizing: border-box;
}
@media(min-width:768px){ .mr-bnav{ display:none; } }
.mr-bnav a {
  display: flex; flex-direction: column; align-items: center; gap: .25rem;
  color: #c3c5d9; text-decoration: none;
  font-family: var(--font-inter), sans-serif;
  font-size: .6rem; font-weight: 600;
  letter-spacing: .05em; text-transform: uppercase;
  transition: color .15s; min-width: 60px;
}
.mr-bnav a.mr-bnav-active { color: #b7c4ff; }
.mr-bnav a:hover { color: #b7c4ff; }

/* ── Pulse animation ── */
@keyframes mr-pulse {
  0%,100%{ opacity:1; } 50%{ opacity:.45; }
}
.mr-pulse { animation: mr-pulse 2s ease-in-out infinite; }

@media(prefers-reduced-motion:reduce){
  .mr-card, .mr-cta, .mr-nav-item, .mr-fab { transition:none !important; }
  .mr-pulse { animation:none; }
}
`

export default async function MisReservasPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const profile = await prisma.profile.findUnique({
    where: { id: user.id },
    select: { role: true, fullName: true, nickname: true, avatarUrl: true },
  })
  if (!profile) redirect('/login')
  if (profile.role !== 'player') redirect('/dashboard')

  const now = new Date()

  const [upcoming, past] = await Promise.all([
    prisma.booking.findMany({
      where: {
        playerId: user.id,
        status: { not: 'cancelled' },
        startTime: { gte: now },
      },
      include: {
        court: { select: { name: true, surface: true, isIndoor: true } },
        club: { select: { name: true, slug: true, coverUrl: true } },
      },
      orderBy: { startTime: 'asc' },
      take: 20,
    }),
    prisma.booking.findMany({
      where: {
        playerId: user.id,
        OR: [{ startTime: { lt: now } }, { status: 'cancelled' }],
      },
      include: {
        court: { select: { name: true } },
        club: { select: { name: true, slug: true } },
      },
      orderBy: { startTime: 'desc' },
      take: 30,
    }),
  ])

  const displayName = profile.fullName ?? profile.nickname ?? 'Jugador'
  const initials = displayName.split(' ').slice(0, 2).map((w: string) => w[0] ?? '').join('').toUpperCase()

  const weekEnd = new Date(now)
  weekEnd.setDate(weekEnd.getDate() + 7)
  const activeThisWeek = upcoming.filter(b => b.startTime <= weekEnd).length

  return (
    <div className="mr-root">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="mr-mesh" aria-hidden="true" />

      <PlayerSidebar
        activePath="/jugador/reservas"
        displayName={displayName}
        initials={initials}
        avatarUrl={profile.avatarUrl}
      />

      {/* ── MOBILE TOP NAV ── */}
      <header className="mr-topnav" role="banner">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{
            width: '2rem', height: '2rem', borderRadius: '6px',
            background: '#0052ff', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontWeight: 800, fontSize: '0.8rem',
            color: '#fff', flexShrink: 0,
          }}>AJ</span>
          <span style={{ fontFamily: 'var(--font-montserrat)', fontSize: '1.125rem', fontWeight: 700, color: '#b7c4ff' }}>
            AJ Padel Club
          </span>
        </div>
        <form action="/api/auth/signout" method="POST">
          <button
            type="submit"
            aria-label="Cerrar sesión"
            style={{
              background: 'transparent',
              border: '1px solid rgba(183,196,255,0.15)',
              borderRadius: '.5rem',
              cursor: 'pointer',
              color: 'rgba(195,197,217,0.60)',
              display: 'flex', alignItems: 'center', gap: '.35rem',
              minHeight: '36px', padding: '0 .625rem',
              fontFamily: 'var(--font-geist-sans), sans-serif',
              fontSize: '.625rem', fontWeight: 700,
              letterSpacing: '.08em', textTransform: 'uppercase',
            }}
          >
            <SignOut size={16} aria-hidden="true" />
            <span>Salir</span>
          </button>
        </form>
      </header>

      {/* ── MAIN ── */}
      <main className="mr-main">
        <div className="mr-inner">

          {/* Page header */}
          <div className="mr-header">
            <div>
              <h1 className="mr-title">Mis Reservas</h1>
              <p className="mr-subtitle">
                <span className="mr-pulse" style={{ display: 'inline-block', width: '0.5rem', height: '0.5rem', borderRadius: '9999px', background: '#00dbe9', marginRight: '0.5rem', verticalAlign: 'middle' }} />
                Tenés{' '}
                <b>{activeThisWeek} partido{activeThisWeek !== 1 ? 's' : ''}</b>
                {' '}activos esta semana
              </p>
            </div>
            <Link href="/clubes" className="mr-cta">
              <Plus size={20} weight="bold" aria-hidden="true" />
              Reservar Nueva Cancha
            </Link>
          </div>

          {/* ── PRÓXIMAS ── */}
          <section style={{ marginBottom: '3rem' }}>
            <p className="mr-section-lbl">Próximas Reservas</p>

            {upcoming.length === 0 ? (
              <div className="mr-empty">
                <CalendarBlank size={52} color="rgba(183,196,255,.22)" style={{ margin: '0 auto 1.25rem', display: 'block' }} aria-hidden="true" />
                <p style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 600, fontSize: '1.125rem', color: '#d4e4fa', margin: '0 0 .5rem' }}>
                  No tenés reservas próximas
                </p>
                <p style={{ fontFamily: 'var(--font-inter), sans-serif', fontSize: '.95rem', color: '#c3c5d9', margin: '0 0 1.5rem' }}>
                  ¡El court te espera! Reservá tu próximo partido.
                </p>
                <Link href="/clubes" className="mr-cta">Reservar cancha</Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {upcoming.map((b) => {
                  const cancellable = canCancel(b.startTime)
                  const isConfirmed = b.status !== 'cancelled'
                  const courtDetail = b.court.surface
                    ? `${b.court.name} · ${b.court.isIndoor ? 'Indoor' : 'Al Aire Libre'}`
                    : b.court.name

                  return (
                    <article key={b.id} className="mr-card">
                      {/* Background image */}
                      <div className="mr-card-img">
                        {b.club.coverUrl
                          ? <Image src={b.club.coverUrl} alt={b.club.name} referrerPolicy="no-referrer" width={260} height={200} sizes="(max-width: 768px) 100vw, 260px" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                          : <div className="mr-card-img-fallback" />}
                        <div className="mr-card-scrim" />
                      </div>

                      {/* Content */}
                      <div className="mr-card-body">

                        {/* Mobile: date strip */}
                        <div className="mr-card-date-strip">
                          <p style={{ fontFamily: 'var(--font-inter), sans-serif', fontSize: '.7rem', fontWeight: 700, color: '#b7c4ff', letterSpacing: '.1em', margin: 0 }}>
                            {fmtDateLabel(b.startTime)}
                          </p>
                          <span className={`mr-badge ${isConfirmed ? 'mr-badge-confirmed' : 'mr-badge-pending'}`}>
                            {isConfirmed ? 'CONFIRMADO' : 'PENDIENTE'}
                          </span>
                        </div>

                        {/* Desktop: top row with title + badge + price */}
                        <div className="mr-card-top-row">
                          <div>
                            <h3 className="mr-card-name">{b.club.name.toUpperCase()}</h3>
                            <p className="mr-card-court-lbl">{courtDetail}</p>
                          </div>
                          <div style={{ textAlign: 'right', flexShrink: 0 }}>
                            <span className={`mr-badge ${isConfirmed ? 'mr-badge-confirmed' : 'mr-badge-pending'}`}>
                              {isConfirmed ? 'CONFIRMADO' : 'PENDIENTE PAGO'}
                            </span>
                            <p className="mr-card-price">${Number(b.amount).toLocaleString('es-AR')}</p>
                          </div>
                        </div>

                        {/* Mobile: club name block */}
                        <div className="mr-card-title-mob">
                          <h3 className="mr-card-name" style={{ fontSize: '1.5rem' }}>{b.club.name}</h3>
                        </div>

                        {/* Meta grid */}
                        <div className="mr-card-meta">
                          <div className="mr-meta-item">
                            <CalendarBlank size={18} color="#b7c4ff" aria-hidden="true" />
                            <div>
                              <p className="mr-meta-lbl">Horario</p>
                              <p className="mr-meta-val">{fmtTime(b.startTime)} - {fmtTime(b.endTime)}</p>
                            </div>
                          </div>
                          <div className="mr-meta-item">
                            <CalendarCheck size={18} color="#b7c4ff" aria-hidden="true" />
                            <div>
                              <p className="mr-meta-lbl">Cancha</p>
                              <p className="mr-meta-val">{b.court.name}</p>
                            </div>
                          </div>
                          <div className="mr-meta-item" style={{ gridColumn: '1/-1' }}>
                            <div>
                              <p className="mr-meta-lbl">Fecha</p>
                              <p className="mr-meta-val" style={{ textTransform: 'capitalize', fontSize: '.8rem' }}>
                                {fmtShort(b.startTime)}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="mr-actions">
                          <Link href={`/${b.club.slug}/book`} className="mr-btn-primary">
                            Ver Detalles
                          </Link>
                          {/* TODO: implement invite players */}
                          <button className="mr-btn-secondary-action" disabled aria-disabled="true">
                            Invitar Jugadores
                          </button>
                          {cancellable
                            ? <CancelBookingBtn bookingId={b.id} />
                            : <span className="mr-no-cancel">No cancelable (&lt;2h)</span>}
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>

          {/* ── HISTORIAL ── */}
          {past.length > 0 && (
            <section>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                <p className="mr-section-lbl" style={{ marginBottom: 0 }}>Historial de Reservas</p>
                <button className="mr-see-all">Ver Todo el Historial</button>
              </div>

              {/* Desktop table */}
              <div className="mr-hist-desktop">
                <table className="mr-table" aria-label="Historial de reservas">
                  <thead>
                    <tr>
                      <th>Club / Cancha</th>
                      <th>Fecha</th>
                      <th>Resultado</th>
                      <th>Estado</th>
                      <th style={{ textAlign: 'right' }}>Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {past.map((b) => {
                      const cancelled = b.status === 'cancelled'
                      return (
                        <tr key={b.id} className="mr-table-row" style={{ opacity: cancelled ? 0.6 : 1 }}>
                          <td>
                            <p className="mr-th-name">{b.club.name}</p>
                            <p className="mr-th-sub">{b.court.name}</p>
                          </td>
                          <td style={{ whiteSpace: 'nowrap', textTransform: 'capitalize' }}>
                            {fmtShort(b.startTime)}
                          </td>
                          <td style={{ color: '#c3c5d9', fontFamily: 'var(--font-inter), sans-serif', fontSize: '.875rem' }}>
                            —
                          </td>
                          <td>
                            <span className={cancelled ? 'mr-badge-cancelled' : 'mr-badge-played'}>
                              {cancelled ? 'Cancelada' : 'Jugado'}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <Link href={`/${b.club.slug}/book`} className="mr-tbl-action" aria-label={`Ver ${b.club.name}`}>
                              <Eye size={20} aria-hidden="true" />
                            </Link>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile list */}
              <div className="mr-hist-mobile">
                {past.map((b) => {
                  const cancelled = b.status === 'cancelled'
                  return (
                    <div key={b.id} className="mr-hist-row" style={{ opacity: cancelled ? 0.55 : 1 }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '.875rem', color: '#d4e4fa', margin: '0 0 .2rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {b.club.name}
                        </p>
                        <p style={{ fontFamily: 'var(--font-inter), sans-serif', fontSize: '.75rem', color: '#c3c5d9', margin: 0, textTransform: 'capitalize' }}>
                          {fmtShort(b.startTime)} · {fmtTime(b.startTime)}
                        </p>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <p style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '.875rem', color: cancelled ? '#c3c5d9' : '#b7c4ff', margin: '0 0 .25rem' }}>
                          ${Number(b.amount).toLocaleString('es-AR')}
                        </p>
                        <span className={cancelled ? 'mr-badge-cancelled' : 'mr-badge-played'}>
                          {cancelled ? 'Cancelada' : 'Jugado'}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          {upcoming.length === 0 && past.length === 0 && (
            <div className="mr-empty" style={{ marginTop: '2rem' }}>
              <CalendarBlank size={52} color="rgba(183,196,255,.22)" style={{ margin: '0 auto 1.25rem', display: 'block' }} aria-hidden="true" />
              <p style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 600, fontSize: '1.125rem', color: '#d4e4fa', margin: '0 0 .5rem' }}>
                Todavía no tenés reservas
              </p>
              <p style={{ fontFamily: 'var(--font-inter), sans-serif', fontSize: '.95rem', color: '#c3c5d9', margin: '0 0 1.5rem' }}>
                Explorá los clubes y reservá tu primera cancha.
              </p>
              <Link href="/clubes" className="mr-cta">Explorar Clubes</Link>
            </div>
          )}

        </div>
      </main>

      {/* FAB mobile */}
      <Link href="/clubes" className="mr-fab" aria-label="Reservar nueva cancha">
        <Plus size={28} weight="bold" aria-hidden="true" />
      </Link>

      {/* ── MOBILE BOTTOM NAV ── */}
      <nav className="mr-bnav" aria-label="Navegación móvil">
        <a href="/jugador">
          <SquaresFour size={22} aria-hidden="true" />
          <span>Inicio</span>
        </a>
        <a href="/clubes">
          <Buildings size={22} aria-hidden="true" />
          <span>Clubes</span>
        </a>
        <a href="/jugador/reservas" className="mr-bnav-active" aria-current="page">
          <CalendarBlank size={22} weight="fill" aria-hidden="true" />
          <span>Reservas</span>
        </a>
        <a href="/profile">
          <UserCircle size={22} aria-hidden="true" />
          <span>Perfil</span>
        </a>
      </nav>
    </div>
  )
}
