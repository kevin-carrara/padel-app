import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/db/prisma'
import { canCancel } from '@/lib/booking/rules'
import { CancelBookingBtn } from './CancelBookingBtn'
import { CalendarBlank, Clock, CheckCircle, XCircle, ArrowLeft } from '@phosphor-icons/react/dist/ssr'

export const dynamic = 'force-dynamic'

function formatDate(d: Date) {
  return d.toLocaleDateString('es-AR', { weekday: 'long', day: '2-digit', month: 'long' })
}
function formatTime(d: Date) {
  return d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false })
}

export default async function MisReservasPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const profile = await prisma.profile.findUnique({ where: { id: user.id }, select: { role: true } })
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
        court: { select: { name: true } },
        club: { select: { name: true, slug: true } },
      },
      orderBy: { startTime: 'asc' },
      take: 20,
    }),
    prisma.booking.findMany({
      where: {
        playerId: user.id,
        OR: [
          { startTime: { lt: now } },
          { status: 'cancelled' },
        ],
      },
      include: {
        court: { select: { name: true } },
        club: { select: { name: true, slug: true } },
      },
      orderBy: { startTime: 'desc' },
      take: 30,
    }),
  ])

  return (
    <div style={{ background: '#EBE9DF', minHeight: '100vh' }}>
      {/* Header */}
      <header style={{
        background: '#004740',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        padding: '0 1.25rem',
        height: '56px',
        display: 'flex',
        alignItems: 'center',
        gap: '0.875rem',
      }}>
        <Link href="/jugador" style={{ color: 'rgba(255,255,255,0.55)', display: 'flex', alignItems: 'center' }}>
          <ArrowLeft size={20} weight="bold" />
        </Link>
        <span className="logo" style={{ color: '#FFFFFF', fontSize: '1.15rem' }}>Mis reservas</span>
      </header>

      <main style={{ maxWidth: '640px', margin: '0 auto', padding: 'clamp(1.25rem, 5vw, 2.5rem) clamp(1rem, 4vw, 1.5rem)' }}>

        {/* ---- PRÓXIMAS ---- */}
        <section style={{ marginBottom: '2.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <CalendarBlank size={18} color="#004740" weight="duotone" />
            <h2 style={{ fontFamily: 'var(--font-montserrat)', fontSize: '0.95rem', fontWeight: 800, color: '#34252F', margin: 0 }}>
              Próximas
            </h2>
            {upcoming.length > 0 && (
              <span style={{
                background: '#004740', color: '#fff', borderRadius: '9999px',
                fontSize: '0.65rem', fontWeight: 700, padding: '0.1rem 0.5rem',
                fontFamily: 'var(--font-montserrat)',
              }}>
                {upcoming.length}
              </span>
            )}
          </div>

          {upcoming.length === 0 ? (
            <div style={{
              background: '#fff', borderRadius: '14px', padding: '2rem',
              border: '1.5px dashed rgba(0,71,64,0.15)', textAlign: 'center',
            }}>
              <CalendarBlank size={36} color="rgba(0,71,64,0.2)" weight="duotone" style={{ marginBottom: '0.75rem' }} />
              <p style={{ color: 'rgba(52,37,47,0.45)', fontFamily: 'var(--font-inter)', fontSize: '0.875rem', margin: 0 }}>
                No tenés reservas próximas
              </p>
              <Link
                href="/clubes"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                  marginTop: '1rem', color: '#004740', fontWeight: 700,
                  fontSize: '0.82rem', textDecoration: 'none',
                  fontFamily: 'var(--font-montserrat)',
                }}
              >
                Reservar cancha →
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {upcoming.map((b) => {
                const cancellable = canCancel(b.startTime)
                return (
                  <div key={b.id} style={{
                    background: '#fff', borderRadius: '14px', padding: '1.25rem 1.375rem',
                    border: '1.5px solid rgba(0,71,64,0.12)',
                    boxShadow: '0 2px 8px rgba(0,71,64,0.06)',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.625rem' }}>
                      <div>
                        <p style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 800, fontSize: '0.95rem', color: '#34252F', margin: '0 0 0.15rem' }}>
                          {b.club.name}
                        </p>
                        <p style={{ fontFamily: 'var(--font-inter)', fontSize: '0.78rem', color: 'rgba(52,37,47,0.5)', margin: 0 }}>
                          {b.court.name}
                        </p>
                      </div>
                      <span style={{
                        background: 'rgba(0,71,64,0.07)', color: '#004740',
                        borderRadius: '9999px', padding: '0.2rem 0.65rem',
                        fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.06em',
                        fontFamily: 'var(--font-montserrat)', textTransform: 'uppercase',
                        whiteSpace: 'nowrap', flexShrink: 0,
                      }}>
                        Confirmada
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.875rem', marginBottom: '0.875rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <CalendarBlank size={13} color="#AE552D" weight="fill" />
                        <span style={{ fontFamily: 'var(--font-inter)', fontSize: '0.82rem', color: '#34252F', fontWeight: 500, textTransform: 'capitalize' }}>
                          {formatDate(b.startTime)}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Clock size={13} color="#AE552D" weight="fill" />
                        <span style={{ fontFamily: 'var(--font-inter)', fontSize: '0.82rem', color: '#34252F', fontWeight: 500 }}>
                          {formatTime(b.startTime)} – {formatTime(b.endTime)}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <span style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 800, fontSize: '1rem', color: '#AE552D' }}>
                        ${Number(b.amount).toLocaleString('es-AR')}
                      </span>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <Link
                          href={`/${b.club.slug}/book`}
                          style={{
                            color: '#004740', fontSize: '0.78rem', fontWeight: 700,
                            textDecoration: 'none', fontFamily: 'var(--font-montserrat)',
                          }}
                        >
                          Ver club
                        </Link>
                        {cancellable && <CancelBookingBtn bookingId={b.id} />}
                        {!cancellable && (
                          <span style={{ fontSize: '0.7rem', color: 'rgba(52,37,47,0.35)', fontFamily: 'var(--font-inter)' }}>
                            No cancelable (&lt;2h)
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* ---- HISTORIAL ---- */}
        {past.length > 0 && (
          <section>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <Clock size={18} color="rgba(52,37,47,0.4)" weight="duotone" />
              <h2 style={{ fontFamily: 'var(--font-montserrat)', fontSize: '0.95rem', fontWeight: 800, color: 'rgba(52,37,47,0.5)', margin: 0 }}>
                Historial
              </h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {past.map((b) => {
                const cancelled = b.status === 'cancelled'
                return (
                  <div key={b.id} style={{
                    background: cancelled ? 'rgba(52,37,47,0.03)' : '#fff',
                    borderRadius: '12px', padding: '1rem 1.25rem',
                    border: `1px solid ${cancelled ? 'rgba(52,37,47,0.08)' : 'rgba(52,37,47,0.06)'}`,
                    display: 'flex', alignItems: 'center', gap: '0.875rem',
                    opacity: cancelled ? 0.7 : 1,
                  }}>
                    {cancelled
                      ? <XCircle size={22} color="rgba(192,57,43,0.5)" weight="fill" style={{ flexShrink: 0 }} />
                      : <CheckCircle size={22} color="#004740" weight="fill" style={{ flexShrink: 0 }} />
                    }
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '0.85rem', color: '#34252F', margin: '0 0 0.1rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {b.club.name} · {b.court.name}
                      </p>
                      <p style={{ fontFamily: 'var(--font-inter)', fontSize: '0.75rem', color: 'rgba(52,37,47,0.45)', margin: 0, textTransform: 'capitalize' }}>
                        {formatDate(b.startTime)} · {formatTime(b.startTime)}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <span style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '0.875rem', color: cancelled ? 'rgba(52,37,47,0.3)' : '#AE552D' }}>
                        ${Number(b.amount).toLocaleString('es-AR')}
                      </span>
                      {cancelled && (
                        <p style={{ fontFamily: 'var(--font-inter)', fontSize: '0.65rem', color: 'rgba(192,57,43,0.55)', margin: '0.1rem 0 0', fontWeight: 600 }}>
                          Cancelada
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {upcoming.length === 0 && past.length === 0 && (
          <div style={{ textAlign: 'center', marginTop: '3rem' }}>
            <p style={{ color: 'rgba(52,37,47,0.4)', fontFamily: 'var(--font-inter)', fontSize: '0.875rem' }}>
              Todavía no tenés reservas registradas.
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
