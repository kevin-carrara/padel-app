import { prisma } from '@/lib/db/prisma'
import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import {
  CalendarBlank, Clock, TennisBall, CurrencyDollar,
  Note, Buildings, User, Phone,
} from '@phosphor-icons/react/dist/ssr'
import BookingActions from './BookingActions'

export const dynamic = 'force-dynamic'

// ─── Helpers ──────────────────────────────────────────────────────────────────
const TZ = 'America/Argentina/Buenos_Aires'

function toART(date: Date, opts: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('es-AR', { timeZone: TZ, ...opts }).format(date)
}
function formatDate(d: Date) {
  return toART(d, { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })
}
function formatTime(d: Date) {
  return toART(d, { hour: '2-digit', minute: '2-digit', hour12: false })
}

// ─── Design tokens ────────────────────────────────────────────────────────────
const STATUS_META: Record<string, { label: string; bg: string; border: string; color: string }> = {
  confirmed: { label: 'CONFIRMADO', bg: 'rgba(0,219,233,0.12)',    border: 'rgba(0,219,233,0.30)',    color: '#00dbe9' },
  cancelled: { label: 'CANCELADO',  bg: 'rgba(255,107,107,0.12)', border: 'rgba(255,107,107,0.30)', color: '#ff6b6b' },
  no_show:   { label: 'NO ASISTIÓ', bg: 'rgba(195,197,217,0.10)', border: 'rgba(195,197,217,0.20)', color: '#c3c5d9' },
  completed: { label: 'COMPLETADO', bg: 'rgba(183,196,255,0.12)', border: 'rgba(183,196,255,0.25)', color: '#b7c4ff' },
}
const PAY_STATUS: Record<string, { label: string; color: string }> = {
  pending:  { label: 'Pendiente',   color: '#f59e0b' },
  paid:     { label: 'Pagado',      color: '#00dbe9' },
  refunded: { label: 'Reembolsado', color: '#b7c4ff' },
}
const PAY_METHOD: Record<string, string> = {
  cash: 'Efectivo', mp: 'Mercado Pago', transfer: 'Transferencia',
}
const SURFACE: Record<string, string> = {
  cristal: 'Cristal', moqueta: 'Moqueta', cemento: 'Cemento',
}
const LEVEL: Record<string, string> = {
  avanzado: 'Avanzado', cuarta: '4ª', quinta: '5ª',
  sexta_mas: '6ª+', sexta: '6ª', septima_mas: '7ª+', septima: '7ª', octava: '8ª',
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const bdCss = `
  /* ── Booking Detail · Luminous Velocity ── */
  @keyframes bd-fadein {
    from { opacity: 0; transform: translateY(14px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes bd-status-pulse {
    0%,100% { box-shadow: 0 0 0 0 rgba(0,219,233,0.45); }
    50%     { box-shadow: 0 0 0 5px rgba(0,219,233,0); }
  }
  .bd-page { animation: bd-fadein .35s ease both; }

  /* Breadcrumb */
  .bd-breadcrumb {
    display: flex; align-items: center; gap: .5rem; margin-bottom: 2rem; flex-wrap: wrap;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5625rem; font-weight: 700; letter-spacing: .14em; text-transform: uppercase;
  }
  .bd-breadcrumb a { color: rgba(195,197,217,0.45); text-decoration: none; transition: color .15s; }
  .bd-breadcrumb a:hover { color: #b7c4ff; }
  .bd-breadcrumb-sep { color: rgba(195,197,217,0.20); }
  .bd-breadcrumb-current { color: rgba(195,197,217,0.75); }

  /* Title */
  .bd-title-section {
    display: flex; align-items: flex-start; justify-content: space-between;
    flex-wrap: wrap; gap: 1.5rem; margin-bottom: 2.5rem;
  }
  .bd-page-title {
    font-family: var(--font-montserrat), sans-serif;
    font-size: clamp(1.75rem, 4vw, 2.5rem); font-weight: 800;
    color: #d4e4fa; letter-spacing: -.03em; line-height: 1.05; margin: 0 0 .375rem;
  }
  .bd-page-subtitle {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .875rem; color: rgba(195,197,217,0.50); margin: 0;
  }

  /* 2-column grid */
  .bd-grid { display: grid; grid-template-columns: 1fr; gap: 2rem; }
  @media (min-width: 1024px) { .bd-grid { grid-template-columns: 2fr 1fr; } }
  .bd-left { display: flex; flex-direction: column; gap: 1.5rem; }
  .bd-right { display: flex; flex-direction: column; gap: 1.5rem; }

  /* Glass card */
  .bd-card {
    background: rgba(5,20,36,0.40);
    backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(183,196,255,0.10);
    border-top-color: rgba(183,196,255,0.18); border-left-color: rgba(183,196,255,0.15);
    border-radius: 1.5rem; overflow: hidden; position: relative;
    box-shadow: 0 0 24px rgba(0,82,255,0.10);
  }
  .bd-card-glow {
    position: absolute; top: -96px; right: -96px;
    width: 256px; height: 256px;
    background: rgba(0,82,255,0.07); border-radius: 9999px;
    filter: blur(80px); pointer-events: none;
  }
  .bd-card-inner { padding: 2rem; position: relative; z-index: 1; }

  /* Court header */
  .bd-court-head {
    display: flex; align-items: flex-start; justify-content: space-between;
    margin-bottom: 2rem; gap: 1rem; flex-wrap: wrap;
  }
  .bd-court-icon {
    width: 56px; height: 56px; border-radius: 1rem; flex-shrink: 0;
    background: rgba(0,82,255,0.18); border: 1px solid rgba(0,82,255,0.30);
    display: flex; align-items: center; justify-content: center;
  }
  .bd-court-info-wrap { display: flex; align-items: center; gap: 1rem; }
  .bd-court-name {
    font-family: var(--font-montserrat), sans-serif;
    font-size: 1.25rem; font-weight: 700; color: #d4e4fa; letter-spacing: -.02em;
    margin: 0 0 .25rem;
  }
  .bd-court-type {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .8125rem; color: rgba(195,197,217,0.50); margin: 0;
  }
  .bd-status-badge {
    display: inline-flex; align-items: center; gap: .5rem; padding: .375rem 1rem;
    border-radius: 9999px; border: 1px solid;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5625rem; font-weight: 700; letter-spacing: .1em;
    text-transform: uppercase; white-space: nowrap; flex-shrink: 0;
  }
  .bd-status-dot { width: 7px; height: 7px; border-radius: 9999px; flex-shrink: 0; }
  .bd-status-confirmed { animation: bd-status-pulse 2.5s ease-in-out infinite; }

  /* Date/Time */
  .bd-dt-grid {
    display: grid; grid-template-columns: 1fr 1fr; gap: 2rem;
    padding: 2rem 0;
    border-top: 1px solid rgba(183,196,255,0.07);
    border-bottom: 1px solid rgba(183,196,255,0.07);
  }
  @media (max-width: 480px) { .bd-dt-grid { grid-template-columns: 1fr; gap: 1.25rem; } }
  .bd-dt-item { display: flex; align-items: flex-start; gap: 1rem; }
  .bd-dt-label {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5rem; font-weight: 700; letter-spacing: .16em; text-transform: uppercase;
    color: rgba(195,197,217,0.40); margin: 0 0 .375rem;
  }
  .bd-dt-value {
    font-family: var(--font-montserrat), sans-serif;
    font-size: 1.0625rem; font-weight: 700; color: #d4e4fa;
    margin: 0; line-height: 1.25; text-transform: capitalize;
  }
  .bd-dt-sub {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; color: rgba(0,82,255,0.65); font-weight: 500; margin-left: .5rem;
  }

  /* Players */
  .bd-players-label {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5rem; font-weight: 700; letter-spacing: .16em; text-transform: uppercase;
    color: rgba(195,197,217,0.40); margin: 2rem 0 1.25rem;
  }
  .bd-players-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
  @media (max-width: 520px) { .bd-players-grid { grid-template-columns: 1fr; } }
  .bd-player-card {
    display: flex; align-items: center; gap: .875rem; padding: 1rem;
    border-radius: 1rem; background: rgba(39,54,71,0.28);
    border: 1px solid rgba(183,196,255,0.05);
    transition: border-color .2s;
  }
  .bd-player-card:hover { border-color: rgba(0,82,255,0.22); }
  .bd-player-avatar {
    width: 46px; height: 46px; border-radius: 9999px; flex-shrink: 0;
    border: 2px solid rgba(183,196,255,0.18); background: rgba(0,82,255,0.14);
    display: flex; align-items: center; justify-content: center;
    font-family: var(--font-montserrat), sans-serif; font-weight: 800;
    font-size: 1.125rem; color: #b7c4ff; overflow: hidden;
  }
  .bd-player-avatar img { width: 100%; height: 100%; object-fit: cover; }
  .bd-player-name {
    font-family: var(--font-montserrat), sans-serif; font-weight: 600;
    font-size: .9375rem; color: #d4e4fa; margin: 0 0 .2rem;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .bd-player-meta {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .725rem; color: rgba(195,197,217,0.45); margin: 0;
  }
  .bd-player-invite {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    gap: .375rem; padding: 1rem; min-height: 82px; border-radius: 1rem;
    border: 1.5px dashed rgba(183,196,255,0.13); background: transparent;
    cursor: default;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5625rem; font-weight: 700; letter-spacing: .1em; text-transform: uppercase;
    color: rgba(0,82,255,0.55);
  }

  /* Cancel reason */
  .bd-cancel-card {
    margin-top: 1.25rem; padding: 1rem 1.25rem; border-radius: .875rem;
    background: rgba(255,107,107,0.06); border: 1px solid rgba(255,107,107,0.18);
  }
  .bd-cancel-reason-label {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5rem; font-weight: 700; letter-spacing: .14em; text-transform: uppercase;
    color: rgba(255,107,107,0.55); margin: 0 0 .375rem;
  }
  .bd-cancel-reason-text {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .875rem; color: rgba(255,107,107,0.75); margin: 0;
  }

  /* Bento */
  .bd-bento-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
  @media (max-width: 520px) { .bd-bento-grid { grid-template-columns: 1fr; } }
  .bd-bento-card {
    background: rgba(5,20,36,0.40);
    backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(183,196,255,0.09); border-radius: 1rem; padding: 1.5rem;
  }
  .bd-bento-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: .75rem; }
  .bd-bento-badge {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5rem; font-weight: 700; letter-spacing: .1em; text-transform: uppercase;
    padding: .2rem .5rem; border-radius: .25rem;
    background: rgba(39,54,71,0.60); color: rgba(195,197,217,0.55);
  }
  .bd-bento-title {
    font-family: var(--font-montserrat), sans-serif; font-weight: 700;
    font-size: 1rem; color: #d4e4fa; margin: 0 0 .375rem;
  }
  .bd-bento-desc {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .8125rem; color: rgba(195,197,217,0.45); margin: 0; line-height: 1.5;
  }

  /* Financials */
  .bd-card-title {
    font-family: var(--font-montserrat), sans-serif; font-weight: 700;
    font-size: 1.25rem; color: #d4e4fa; margin: 0 0 1.5rem;
  }
  .bd-fin-row {
    display: flex; justify-content: space-between; align-items: center;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .875rem; color: rgba(195,197,217,0.50); padding: .3rem 0;
  }
  .bd-fin-value { color: #d4e4fa; font-weight: 600; }
  .bd-fin-divider { height: 1px; background: rgba(183,196,255,0.07); margin: 1rem 0; }
  .bd-fin-total-row { display: flex; justify-content: space-between; align-items: center; }
  .bd-fin-total-label {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5rem; font-weight: 700; letter-spacing: .16em; text-transform: uppercase;
    color: rgba(195,197,217,0.50);
  }
  .bd-fin-total-amount {
    font-family: var(--font-montserrat), sans-serif; font-size: 1.875rem;
    font-weight: 800; color: #b7c4ff; letter-spacing: -.03em;
  }
  .bd-pay-pill {
    margin-top: 1.75rem; display: flex; align-items: center; gap: .75rem;
    padding: .875rem 1rem; border-radius: .875rem;
    background: rgba(0,82,255,0.08); border: 1px solid rgba(0,82,255,0.18);
  }
  .bd-pay-method {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; color: rgba(195,197,217,0.45); margin: 0 0 .15rem;
  }
  .bd-pay-status-label {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6875rem; font-weight: 700; letter-spacing: .1em; text-transform: uppercase;
    margin: 0;
  }

  /* Court info */
  .bd-info-card {
    padding: 1.5rem; border-radius: 1.5rem;
    background: rgba(5,20,36,0.40);
    backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(183,196,255,0.09);
  }
  .bd-info-card-title {
    font-family: var(--font-montserrat), sans-serif; font-weight: 700;
    font-size: 1rem; color: #d4e4fa; margin: 0 0 1rem;
  }
  .bd-info-row {
    display: flex; align-items: center; gap: .75rem; padding: .625rem 0;
    border-bottom: 1px solid rgba(183,196,255,0.06);
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
  }
  .bd-info-row:last-child { border-bottom: none; }
  .bd-info-key {
    font-size: .5rem; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;
    color: rgba(195,197,217,0.35); min-width: 72px;
  }
  .bd-info-val { font-size: .875rem; color: #d4e4fa; font-weight: 600; }

  /* Support */
  .bd-support-card {
    padding: 1.5rem; border-radius: 1.5rem;
    border: 1.5px dashed rgba(183,196,255,0.12);
    display: flex; flex-direction: column; align-items: center;
    text-align: center; gap: .625rem;
  }
  .bd-support-icon {
    width: 40px; height: 40px; border-radius: .75rem;
    background: rgba(183,196,255,0.07);
    display: flex; align-items: center; justify-content: center;
  }
  .bd-support-text {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .8125rem; color: rgba(195,197,217,0.40); margin: 0;
  }
  .bd-support-link {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5625rem; font-weight: 700; letter-spacing: .14em; text-transform: uppercase;
    color: #b7c4ff; text-decoration: none; transition: color .15s;
  }
  .bd-support-link:hover { color: #d4e4fa; }
`

export default async function BookingDetailPage({
  params,
}: {
  params: Promise<{ bookingId: string }>
}) {
  const { bookingId } = await params

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const profile = await prisma.profile.findUnique({ where: { id: user.id } })
  if (!profile?.clubId) redirect('/dashboard')

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      court: { select: { name: true, surface: true, isIndoor: true, pricePerHour: true } },
      player: { select: { fullName: true, nickname: true, avatarUrl: true, playerLevel: true, phone: true } },
      createdBy: { select: { fullName: true, nickname: true } },
    },
  })

  if (!booking || booking.clubId !== profile.clubId) notFound()

  // ─── Derived values ──────────────────────────────────────────────────────────
  const st = STATUS_META[booking.status] ?? STATUS_META.confirmed
  const payMeta = PAY_STATUS[booking.paymentStatus] ?? PAY_STATUS.pending
  const bookingRef = `RES-${bookingId.slice(0, 6).toUpperCase()}`
  const dateStr = formatDate(booking.startTime)
  const timeRange = `${formatTime(booking.startTime)} — ${formatTime(booking.endTime)}`
  const courtType = `${booking.court.isIndoor ? 'Indoor' : 'Outdoor'} · ${SURFACE[booking.court.surface] ?? booking.court.surface}`
  const playerDisplayName = booking.player?.fullName ?? booking.player?.nickname ?? booking.playerName
  const playerInitial = playerDisplayName.charAt(0).toUpperCase()
  const playerLevel = booking.player?.playerLevel ? (LEVEL[booking.player.playerLevel] ?? booking.player.playerLevel) : null
  const playerPhone = booking.player?.phone ?? booking.playerPhone
  const playerAvatar = booking.player?.avatarUrl
  const createdByName = booking.createdBy?.fullName ?? booking.createdBy?.nickname
  const amount = Number(booking.amount).toLocaleString('es-AR', {
    style: 'currency', currency: 'ARS', minimumFractionDigits: 0,
  })
  const pricePerHour = Number(booking.court.pricePerHour).toLocaleString('es-AR', {
    style: 'currency', currency: 'ARS', minimumFractionDigits: 0,
  })

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: bdCss }} />
      <div className="bd-page">

        {/* ── Breadcrumbs ── */}
        <nav className="bd-breadcrumb" aria-label="Breadcrumb">
          <Link href="/dashboard">Dashboard</Link>
          <span className="bd-breadcrumb-sep">›</span>
          <Link href="/dashboard/calendar">Reservas</Link>
          <span className="bd-breadcrumb-sep">›</span>
          <span className="bd-breadcrumb-current">{bookingRef}</span>
        </nav>

        {/* ── Title + Actions ── */}
        <div className="bd-title-section">
          <div>
            <h1 className="bd-page-title">Detalle de Reserva</h1>
            <p className="bd-page-subtitle">Administrá y revisá los detalles de esta reserva de cancha.</p>
          </div>
          <BookingActions
            bookingId={bookingId}
            playerName={booking.playerName}
            startTime={booking.startTime.toISOString()}
            status={booking.status}
          />
        </div>

        {/* ── 2-column grid ── */}
        <div className="bd-grid">

          {/* ──────── LEFT ──────── */}
          <div className="bd-left">

            {/* Main booking card */}
            <div className="bd-card">
              <div className="bd-card-glow" aria-hidden="true" />
              <div className="bd-card-inner">

                {/* Court + Status */}
                <div className="bd-court-head">
                  <div className="bd-court-info-wrap">
                    <div className="bd-court-icon" aria-hidden="true">
                      <TennisBall size={28} color="#b7c4ff" weight="fill" />
                    </div>
                    <div>
                      <h2 className="bd-court-name">{booking.court.name}</h2>
                      <p className="bd-court-type">{courtType}</p>
                    </div>
                  </div>
                  <div
                    className={`bd-status-badge${booking.status === 'confirmed' ? ' bd-status-confirmed' : ''}`}
                    style={{ backgroundColor: st.bg, borderColor: st.border, color: st.color }}
                  >
                    <span
                      className="bd-status-dot"
                      style={{ background: st.color, boxShadow: `0 0 7px ${st.color}` }}
                    />
                    {st.label}
                  </div>
                </div>

                {/* Date / Time */}
                <div className="bd-dt-grid">
                  <div className="bd-dt-item">
                    <CalendarBlank size={22} color="#b7c4ff" weight="duotone" aria-hidden="true" />
                    <div>
                      <p className="bd-dt-label">Fecha</p>
                      <p className="bd-dt-value">{dateStr}</p>
                    </div>
                  </div>
                  <div className="bd-dt-item">
                    <Clock size={22} color="#b7c4ff" weight="duotone" aria-hidden="true" />
                    <div>
                      <p className="bd-dt-label">Horario</p>
                      <p className="bd-dt-value" style={{ textTransform: 'none' }}>
                        {timeRange}
                        <span className="bd-dt-sub">({booking.durationMin} min)</span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Player */}
                <p className="bd-players-label">Jugador registrado</p>
                <div className="bd-players-grid">

                  {/* Player card */}
                  <div className="bd-player-card">
                    <div className="bd-player-avatar">
                      {playerAvatar
                        ? <img src={playerAvatar} alt={playerDisplayName} />
                        : playerInitial
                      }
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p className="bd-player-name">{playerDisplayName}</p>
                      <p className="bd-player-meta">
                        {playerLevel ? `Nivel: ${playerLevel}` : 'Sin nivel'}
                      </p>
                      {playerPhone && (
                        <p className="bd-player-meta" style={{ marginTop: '.1rem' }}>{playerPhone}</p>
                      )}
                    </div>
                  </div>

                  {/* Created-by admin (if present and name is known) */}
                  {createdByName && (
                    <div className="bd-player-card">
                      <div
                        className="bd-player-avatar"
                        style={{ background: 'rgba(0,219,233,0.10)', color: '#00dbe9' }}
                      >
                        {createdByName.charAt(0).toUpperCase()}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p className="bd-player-name">{createdByName}</p>
                        <p className="bd-player-meta">Creó la reserva</p>
                      </div>
                    </div>
                  )}

                  {/* Invite placeholder */}
                  <div className="bd-player-invite" aria-hidden="true">
                    <User size={18} color="rgba(0,82,255,0.55)" />
                    <span>Invitar jugador</span>
                  </div>
                </div>

                {/* Cancel reason */}
                {booking.status === 'cancelled' && booking.cancelReason && (
                  <div className="bd-cancel-card">
                    <p className="bd-cancel-reason-label">Motivo de cancelación</p>
                    <p className="bd-cancel-reason-text">{booking.cancelReason}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Bento row: Notes + Court */}
            <div className="bd-bento-grid">
              <div className="bd-bento-card">
                <div className="bd-bento-top">
                  <Note size={22} color="#b7c4ff" weight="duotone" aria-hidden="true" />
                  <span className="bd-bento-badge">{booking.notes ? 'CON NOTA' : 'SIN NOTA'}</span>
                </div>
                <h3 className="bd-bento-title">Notas</h3>
                <p className="bd-bento-desc">{booking.notes ?? 'Sin observaciones para esta reserva.'}</p>
              </div>
              <div className="bd-bento-card">
                <div className="bd-bento-top">
                  <Buildings size={22} color="#00dbe9" weight="duotone" aria-hidden="true" />
                  <span className="bd-bento-badge">{booking.court.isIndoor ? 'INDOOR' : 'OUTDOOR'}</span>
                </div>
                <h3 className="bd-bento-title">Cancha</h3>
                <p className="bd-bento-desc">
                  Superficie {SURFACE[booking.court.surface] ?? booking.court.surface}.{' '}
                  Precio: {pricePerHour}/hr.
                </p>
              </div>
            </div>
          </div>

          {/* ──────── RIGHT ──────── */}
          <div className="bd-right">

            {/* Financials */}
            <div className="bd-card">
              <div style={{
                position: 'absolute', top: 0, right: 0, padding: '1rem',
                opacity: .10, pointerEvents: 'none',
              }} aria-hidden="true">
                <CurrencyDollar size={72} color="#b7c4ff" />
              </div>
              <div className="bd-card-inner">
                <h3 className="bd-card-title">Financiero</h3>
                <div className="bd-fin-row">
                  <span>Cancha ({booking.durationMin} min)</span>
                  <span className="bd-fin-value">{amount}</span>
                </div>
                <div className="bd-fin-divider" />
                <div className="bd-fin-total-row">
                  <span className="bd-fin-total-label">Total</span>
                  <span className="bd-fin-total-amount">{amount}</span>
                </div>
                <div className="bd-pay-pill">
                  <CurrencyDollar size={20} color="#b7c4ff" aria-hidden="true" />
                  <div>
                    <p className="bd-pay-method">
                      {booking.paymentMethod ? PAY_METHOD[booking.paymentMethod] : 'Método no especificado'}
                    </p>
                    <p className="bd-pay-status-label" style={{ color: payMeta.color }}>
                      {payMeta.label}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Court info */}
            <div className="bd-info-card">
              <h3 className="bd-info-card-title">Info de cancha</h3>
              <div className="bd-info-row">
                <span className="bd-info-key">Nombre</span>
                <span className="bd-info-val">{booking.court.name}</span>
              </div>
              <div className="bd-info-row">
                <span className="bd-info-key">Superficie</span>
                <span className="bd-info-val">{SURFACE[booking.court.surface] ?? booking.court.surface}</span>
              </div>
              <div className="bd-info-row">
                <span className="bd-info-key">Tipo</span>
                <span className="bd-info-val">{booking.court.isIndoor ? 'Indoor' : 'Outdoor'}</span>
              </div>
              <div className="bd-info-row">
                <span className="bd-info-key">Precio/hr</span>
                <span className="bd-info-val">{pricePerHour}</span>
              </div>
              <div className="bd-info-row">
                <span className="bd-info-key">ID</span>
                <span className="bd-info-val" style={{
                  fontFamily: 'var(--font-geist-sans)',
                  fontSize: '.75rem', color: 'rgba(195,197,217,0.45)', fontWeight: 500,
                }}>
                  {bookingRef}
                </span>
              </div>
            </div>

            {/* Support */}
            <div className="bd-support-card">
              <div className="bd-support-icon">
                <Phone size={18} color="rgba(195,197,217,0.45)" aria-hidden="true" />
              </div>
              <p className="bd-support-text">¿Necesitás ayuda con esta reserva?</p>
              <a href="mailto:soporte@ajpadelclub.com" className="bd-support-link">
                Contactar Soporte
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
