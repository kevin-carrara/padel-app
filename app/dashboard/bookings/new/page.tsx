import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/db/prisma'
import { redirect } from 'next/navigation'
import NewBookingForm from './NewBookingForm'
import { WarningCircle } from '@phosphor-icons/react/dist/ssr'

export const dynamic = 'force-dynamic'

// ── Styles ───────────────────────────────────────────────────────────────────
const nbPageCss = `
  /* ── New Booking Page · Luminous Velocity ── */
  .nbp-root { max-width: 820px; }

  .nbp-breadcrumb {
    display: flex; align-items: center; gap: 0.375rem;
    margin-bottom: 1.25rem;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: 0.6875rem; font-weight: 600;
    letter-spacing: 0.10em; text-transform: uppercase;
    color: rgba(195,197,217,0.45);
  }
  .nbp-breadcrumb-link {
    color: rgba(195,197,217,0.45); text-decoration: none; transition: color 0.15s;
  }
  .nbp-breadcrumb-link:hover { color: #b7c4ff; }
  .nbp-breadcrumb-sep { color: rgba(195,197,217,0.20); margin: 0 0.1rem; }

  .nbp-title {
    font-family: var(--font-montserrat), sans-serif;
    font-size: clamp(1.5rem, 4vw, 1.875rem); font-weight: 800;
    color: #d4e4fa; letter-spacing: -0.02em; margin: 0 0 0.35rem;
  }
  .nbp-subtitle {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: 0.8125rem; color: rgba(195,197,217,0.45);
    margin: 0 0 2rem; line-height: 1.5;
  }

  .nbp-empty {
    background: rgba(18,33,49,0.50);
    backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(183,196,255,0.08); border-radius: 1rem;
    padding: 3rem 2rem;
    display: flex; flex-direction: column; align-items: center;
    gap: 0.875rem; text-align: center;
  }
  .nbp-empty-icon {
    width: 48px; height: 48px;
    background: rgba(255,107,107,0.09); border: 1px solid rgba(255,107,107,0.18);
    border-radius: 12px; display: flex; align-items: center; justify-content: center;
  }
  .nbp-empty-text {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: 0.875rem; color: rgba(195,197,217,0.50); line-height: 1.55;
  }
  .nbp-empty-link { color: #00dbe9; font-weight: 600; text-decoration: none; transition: opacity 0.15s; }
  .nbp-empty-link:hover { opacity: 0.70; }
`

// ── Page ─────────────────────────────────────────────────────────────────────
export default async function NewBookingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const profile = await prisma.profile.findUnique({ where: { id: user.id } })
  if (!profile?.clubId) redirect('/dashboard')

  const courts = await prisma.court.findMany({
    where: { clubId: profile.clubId, isActive: true },
    select: {
      id: true, name: true, pricePerHour: true, surface: true, isIndoor: true,
      schedules: { select: { slotDuration: true }, take: 1 },
    },
    orderBy: { name: 'asc' },
  })
  const serializableCourts = courts.map(c => {
    const slotDuration = c.schedules[0]?.slotDuration ?? 60
    return {
      id: c.id,
      name: c.name,
      surface: c.surface,
      isIndoor: c.isIndoor,
      slotPrice: Math.round(Number(c.pricePerHour) * slotDuration / 60),
    }
  })

  return (
    <div className="nbp-root">
      <style dangerouslySetInnerHTML={{ __html: nbPageCss }} />

      <nav className="nbp-breadcrumb" aria-label="Breadcrumb">
        <Link href="/dashboard/bookings" className="nbp-breadcrumb-link">Reservas</Link>
        <span className="nbp-breadcrumb-sep" aria-hidden="true">/</span>
        <span aria-current="page">Registrar</span>
      </nav>

      <h1 className="nbp-title">Nueva reserva</h1>
      <p className="nbp-subtitle">Completá los pasos para crear una reserva manual.</p>

      {courts.length === 0 ? (
        <div className="nbp-empty" role="status">
          <div className="nbp-empty-icon" aria-hidden="true">
            <WarningCircle size={24} color="#ff6b6b" weight="duotone" />
          </div>
          <p className="nbp-empty-text">
            No hay canchas activas configuradas.{' '}
            <Link href="/dashboard/settings" className="nbp-empty-link">
              Crear una cancha →
            </Link>
          </p>
        </div>
      ) : (
        <NewBookingForm courts={serializableCourts} />
      )}
    </div>
  )
}
