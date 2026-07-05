import { prisma } from '@/lib/db/prisma'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import ClubSettingsForm from './ClubSettingsForm'
import CourtsPanel from './CourtsPanel'

export const dynamic = 'force-dynamic'

const cmCss = `
  /* ── Club Management Page · Luminous Velocity ── */
  @keyframes cm-fadein {
    from { opacity: 0; transform: translateY(14px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .cm-page { animation: cm-fadein .35s ease both; }

  .cm-breadcrumb {
    display: flex; align-items: center; gap: .5rem; margin-bottom: 1.5rem; flex-wrap: wrap;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5625rem; font-weight: 700; letter-spacing: .14em; text-transform: uppercase;
  }
  .cm-breadcrumb a { color: rgba(195,197,217,0.45); text-decoration: none; transition: color .15s; }
  .cm-breadcrumb a:hover { color: #b7c4ff; }
  .cm-breadcrumb-sep { color: rgba(195,197,217,0.20); }
  .cm-breadcrumb-current { color: #00dbe9; }

  .cm-header {
    display: flex; align-items: flex-end; justify-content: space-between;
    flex-wrap: wrap; gap: 1.25rem; margin-bottom: 2.5rem;
  }
  .cm-title {
    font-family: var(--font-montserrat), sans-serif;
    font-size: clamp(1.75rem, 4vw, 2.5rem); font-weight: 800;
    color: #d4e4fa; letter-spacing: -.03em; line-height: 1.05; margin: 0 0 .375rem;
  }
  .cm-subtitle {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .875rem; color: rgba(195,197,217,0.50); margin: 0;
  }

  .cm-grid { display: grid; grid-template-columns: 1fr; gap: 2rem; }
  @media (min-width: 1024px) { .cm-grid { grid-template-columns: minmax(300px, 1fr) minmax(0, 2fr); } }
`

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const profile = await prisma.profile.findUnique({
    where: { id: user.id },
    select: { clubId: true, role: true },
  })
  if (!profile?.clubId) redirect('/dashboard')

  const [club, courts] = await Promise.all([
    prisma.club.findUnique({
      where: { id: profile.clubId },
      select: {
        id: true, name: true, slug: true, address: true, phone: true,
        description: true, coverUrl: true, amenities: true, subscriptionStatus: true,
      },
    }),
    prisma.court.findMany({
      where: { clubId: profile.clubId },
      include: {
        schedules: { select: { dayOfWeek: true, openTime: true, closeTime: true, slotDuration: true } },
        _count: { select: { bookings: true } },
      },
      orderBy: { name: 'asc' },
    }),
  ])

  if (!club) redirect('/dashboard')

  const serializedCourts = courts.map(c => ({ ...c, pricePerHour: Number(c.pricePerHour) }))

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: cmCss }} />
      <div className="cm-page">

        <nav className="cm-breadcrumb" aria-label="Breadcrumb">
          <Link href="/dashboard">Admin</Link>
          <span className="cm-breadcrumb-sep">›</span>
          <span className="cm-breadcrumb-current">Gestión del Club</span>
        </nav>

        <div className="cm-header">
          <div>
            <h1 className="cm-title">Gestión del Club</h1>
            <p className="cm-subtitle">Configuración técnica y operativa de las instalaciones.</p>
          </div>
        </div>

        <div className="cm-grid">
          {/* Left: club info form */}
          <ClubSettingsForm club={club} />

          {/* Right: courts management */}
          <CourtsPanel courts={serializedCourts} clubId={profile.clubId} />
        </div>
      </div>
    </>
  )
}
