import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db/prisma'
import { createClient } from '@/lib/supabase/server'
import { getAvailableSlots } from '@/lib/booking/availability'
import PublicBookingForm from './PublicBookingForm'
import { BrandMark } from '@/components/ui/BrandMark'
import { BrandWordmark } from '@/components/ui/BrandWordmark'
import {
  MapPin,
  House, MagnifyingGlass, Plus, CalendarBlank, User, Question,
  Wine, Drop, Door, Television, DropSimple, Car, WifiHigh, Key, Storefront, Student, Lamp,
} from '@phosphor-icons/react/dist/ssr'
import type { ComponentType } from 'react'

type PhosphorIconSSR = ComponentType<{ size?: number; color?: string; weight?: string }>

const AMENITY_MAP: Record<string, { label: string; Icon: PhosphorIconSSR }> = {
  bar:         { label: 'Bar / Cantina',        Icon: Wine as PhosphorIconSSR },
  showers:     { label: 'Duchas',               Icon: Drop as PhosphorIconSSR },
  vestuarios:  { label: 'Vestuarios',           Icon: Door as PhosphorIconSSR },
  tv:          { label: 'TV / Pantallas',       Icon: Television as PhosphorIconSSR },
  free_water:  { label: 'Agua gratis',          Icon: DropSimple as PhosphorIconSSR },
  parking:     { label: 'Estacionamiento',      Icon: Car as PhosphorIconSSR },
  wifi:        { label: 'Wi-Fi',                Icon: WifiHigh as PhosphorIconSSR },
  locker_room: { label: 'Casilleros',           Icon: Key as PhosphorIconSSR },
  pro_shop:    { label: 'Tienda de equipos',    Icon: Storefront as PhosphorIconSSR },
  coaching:    { label: 'Clases / Coaching',    Icon: Student as PhosphorIconSSR },
  lighting:    { label: 'Iluminación nocturna', Icon: Lamp as PhosphorIconSSR },
}


export const dynamic = 'force-dynamic'

const pbCss = `
  /* ── Public Booking Page · Luminous Velocity ── */
  .pb-body { background: #051424; color: #d4e4fa; min-height: 100vh; }

  /* TopNav */
  .pb-topnav {
    position: fixed; top: 0; width: 100%; z-index: 50;
    background: rgba(5,20,36,0.50); backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border-bottom: 1px solid rgba(67,70,86,0.15);
    height: 80px; display: flex; align-items: center;
    justify-content: space-between; padding: 0 4rem;
  }
  @media (max-width: 768px) { .pb-topnav { padding: 0 1.25rem; } }
  .pb-logo {
    font-family: var(--font-montserrat), sans-serif;
    font-weight: 600; font-size: 1.5rem; color: #b7c4ff; text-decoration: none;
    display: inline-flex; align-items: center; gap: .5rem;
  }
  .pb-nav-links { display: none; }
  @media (min-width: 768px) { .pb-nav-links { display: flex; gap: 2rem; } }
  .pb-nav-link {
    font-family: var(--font-montserrat), sans-serif;
    font-size: 1rem; color: rgba(195,197,217,0.55); text-decoration: none;
    transition: color .15s;
  }
  .pb-nav-link:hover { color: #b7c4ff; }
  .pb-nav-link-active {
    color: #b7c4ff; font-weight: 700;
    border-bottom: 2px solid #b7c4ff; padding-bottom: 4px;
  }
  .pb-user-pill {
    display: flex; align-items: center; gap: .625rem;
    background: rgba(39,54,71,0.50); border: 1px solid rgba(67,70,86,0.10);
    border-radius: 999px; padding: .375rem .875rem;
    font-family: var(--font-montserrat), sans-serif;
    font-size: .875rem; font-weight: 600; color: #d4e4fa; text-decoration: none;
  }

  /* Hero */
  .pb-hero {
    position: relative; width: 100%; height: 400px; overflow: hidden;
  }
  .pb-hero-bg {
    position: absolute; inset: 0; z-index: 0;
    background-size: cover; background-position: center;
    transform: scale(1.05);
    filter: blur(4px) brightness(.50);
  }
  .pb-hero-bg-grad {
    position: absolute; inset: 0; z-index: 0;
    background-image:
      linear-gradient(rgba(183,196,255,0.035) 1px, transparent 1px),
      linear-gradient(90deg, rgba(183,196,255,0.035) 1px, transparent 1px),
      linear-gradient(135deg, rgba(0,52,120,0.88) 0%, rgba(0,20,60,0.96) 100%);
    background-size: 36px 36px, 36px 36px, 100% 100%;
  }
  .pb-hero-overlay {
    position: absolute; inset: 0;
    background: linear-gradient(to top, #051424 0%, transparent 60%);
  }
  .pb-hero-content {
    position: relative; z-index: 10;
    max-width: 1280px; margin: 0 auto;
    padding: 0 4rem 3rem; height: 100%;
    display: flex; flex-direction: column; justify-content: flex-end;
  }
  @media (max-width: 1024px) { .pb-hero-content { padding: 0 1.25rem 2.5rem; } }
  .pb-hero-badge {
    display: inline-flex; align-items: center; gap: .5rem;
    padding: .25rem .75rem; border-radius: 999px;
    background: rgba(183,196,255,0.18); border: 1px solid rgba(183,196,255,0.28);
    color: #b7c4ff; font-family: var(--font-montserrat), sans-serif;
    font-size: .625rem; font-weight: 700; letter-spacing: .16em;
    text-transform: uppercase; margin-bottom: 1rem; width: fit-content;
  }
  .pb-hero-title {
    font-family: var(--font-montserrat), sans-serif;
    font-size: clamp(2.25rem, 6vw, 4rem); font-weight: 800;
    color: #d4e4fa; letter-spacing: -.02em; line-height: 1.1;
    margin: 0 0 .625rem;
  }
  .pb-hero-desc {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: 1rem; color: rgba(195,197,217,0.65); line-height: 1.55;
    margin: 0 0 .75rem; max-width: 600px;
  }
  @media (max-width: 767px) { .pb-hero-desc { font-size: .875rem; } }

  .pb-hero-meta {
    display: flex; align-items: center; gap: 1.5rem; flex-wrap: wrap;
    font-family: var(--font-montserrat), sans-serif; font-size: 1rem;
    color: rgba(195,197,217,0.65);
  }
  .pb-hero-meta-item { display: flex; align-items: center; gap: .5rem; }
  /* Amenities in hero: hidden on mobile */
  .pb-hero-meta-amenities { display: contents; }
  @media (max-width: 767px) {
    .pb-hero-meta-amenities { display: none; }
  }

  /* Mobile-only amenities strip — below the hero */
  .pb-amenities-mobile {
    display: none;
    padding: 1rem 1.25rem;
    border-bottom: 1px solid rgba(183,196,255,0.07);
  }
  @media (max-width: 767px) {
    .pb-amenities-mobile {
      display: flex; flex-wrap: wrap; gap: .5rem;
      font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
      font-size: .75rem; color: rgba(183,196,255,0.65);
    }
  }
  .pb-amenity-mobile-item {
    display: flex; align-items: center; gap: .375rem;
    padding: .3rem .75rem; border-radius: 9999px;
    background: rgba(18,33,49,0.60);
    border: 1px solid rgba(183,196,255,0.10);
  }

  /* Main container */
  .pb-main {
    padding-top: 80px; padding-bottom: 6rem;
    background: #051424;
  }
  .pb-container {
    max-width: 1280px; margin: 0 auto; padding: 0 4rem;
    margin-top: -2rem; position: relative; z-index: 20;
  }
  @media (max-width: 1024px) { .pb-container { padding: 0 1.25rem; } }

  /* Mobile bottom nav */
  .pb-mobile-nav { display: none; }
  @media (max-width: 767px) {
    .pb-mobile-nav {
      display: flex; position: fixed; bottom: 0; left: 0; right: 0; z-index: 50;
      background: rgba(18,28,44,0.90); backdrop-filter: blur(20px);
      border-top: 1px solid rgba(67,70,86,0.10);
      padding: 1rem 1.5rem; justify-content: space-between; align-items: center;
    }
  }
  .pb-mnav-item { display: flex; flex-direction: column; align-items: center; gap: .25rem; background: none; border: none; cursor: pointer; }
  .pb-mnav-icon { font-size: 1.375rem; line-height: 1; }
  .pb-mnav-label {
    font-size: .5625rem; font-weight: 700; text-transform: uppercase;
    letter-spacing: -.01em; font-family: var(--font-montserrat), sans-serif;
  }
  .pb-mnav-active .pb-mnav-icon,
  .pb-mnav-active .pb-mnav-label { color: #b7c4ff; }
  .pb-mnav-inactive .pb-mnav-icon,
  .pb-mnav-inactive .pb-mnav-label { color: rgba(195,197,217,0.40); }
  .pb-mnav-fab {
    width: 60px; height: 60px; background: #b7c4ff; border-radius: 999px;
    display: flex; align-items: center; justify-content: center;
    color: #002682; margin-top: -2.25rem;
    box-shadow: 0 4px 20px rgba(183,196,255,0.40); border: 4px solid #051424;
    font-size: 1.75rem; font-weight: 300; cursor: pointer;
  }

  /* Desktop floating help */
  .pb-fab {
    display: none;
  }
  @media (min-width: 768px) {
    .pb-fab {
      display: flex; position: fixed; bottom: 2rem; right: 4rem; z-index: 50;
      align-items: center; gap: .5rem;
      background: rgba(39,54,71,0.85); backdrop-filter: blur(12px);
      color: #d4e4fa; padding: .75rem 1.5rem; border-radius: 999px;
      border: 1px solid rgba(67,70,86,0.10); cursor: pointer;
      box-shadow: 0 8px 24px rgba(0,0,0,0.40);
      font-family: var(--font-montserrat), sans-serif; font-weight: 600; font-size: .875rem;
      text-decoration: none; transition: background .15s;
    }
    .pb-fab:hover { background: rgba(44,58,76,0.95); }
  }

  /* Footer */
  .pb-footer {
    background: #010f1f; border-top: 1px solid rgba(67,70,86,0.06);
    padding: 3rem 4rem;
  }
  @media (max-width: 768px) { .pb-footer { padding: 3rem 1.25rem; } }
  .pb-footer-inner {
    max-width: 1280px; margin: 0 auto;
    display: flex; flex-direction: column; gap: 1.5rem;
    align-items: center; justify-content: space-between;
  }
  @media (min-width: 768px) { .pb-footer-inner { flex-direction: row; } }
  .pb-footer-logo { font-family: var(--font-montserrat), sans-serif; font-weight: 600; font-size: 1.5rem; color: #b7c4ff; margin: 0 0 .375rem; }
  .pb-footer-copy { font-family: var(--font-montserrat), sans-serif; color: rgba(195,197,217,0.40); font-size: .875rem; margin: 0; max-width: 220px; }
  .pb-footer-links { display: flex; gap: 2rem; flex-wrap: wrap; justify-content: center; }
  .pb-footer-link {
    color: rgba(195,197,217,0.45); text-decoration: none;
    font-size: 1rem; font-family: var(--font-montserrat), sans-serif;
    transition: color .15s;
  }
  .pb-footer-link:hover { color: #00dbe9; }
`

const SURFACE_LABEL: Record<string, string> = {
  cristal: 'Cristal Panorámico', moqueta: 'Moqueta', cemento: 'Cemento',
}

export default async function PublicBookPage({
  params,
  searchParams,
}: {
  params: Promise<{ clubSlug: string }>
  searchParams: Promise<{ courtId?: string; date?: string }>
}) {
  const { clubSlug } = await params
  const query = await searchParams

  const club = await prisma.club.findUnique({
    where: { slug: clubSlug },
    select: {
      id: true, name: true, slug: true,
      address: true, coverUrl: true, amenities: true,
      description: true,
      subscriptionStatus: true,
      courts: {
        where: { isActive: true },
        select: { id: true, name: true, surface: true, isIndoor: true },
        orderBy: { name: 'asc' },
      },
    },
  })

  if (!club || (club.subscriptionStatus !== 'active' && club.subscriptionStatus !== 'trial')) notFound()

  // Fetch logged-in player's name + phone to pre-fill the booking modal
  let prefillName = ''
  let prefillPhone = ''
  let isStaff = false
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const profile = await prisma.profile.findUnique({
        where: { id: user.id },
        select: { role: true, fullName: true, nickname: true, phone: true },
      })
      if (profile?.role === 'player') {
        prefillName  = profile.fullName ?? profile.nickname ?? ''
        prefillPhone = profile.phone ?? ''
      } else if (profile?.role === 'club_admin' || profile?.role === 'receptionist' || profile?.role === 'superadmin') {
        isStaff = true
      }
    }
  } catch { /* unauthenticated or no profile — fields stay empty */ }

  const courts = club.courts
  const defaultCourtId = courts[0]?.id
  const selectedCourtId = query.courtId && courts.some(c => c.id === query.courtId)
    ? query.courtId
    : defaultCourtId

  const selectedDate = query.date ?? new Date().toISOString().slice(0, 10)

  // Sequential fetch to avoid exhausting the single Prisma connection pool slot
  const allCourtSlots: Awaited<ReturnType<typeof getAvailableSlots>>[] = []
  for (const court of courts) {
    allCourtSlots.push(await getAvailableSlots(court.id, selectedDate))
  }

  const selectedCourtIndex = courts.findIndex(c => c.id === selectedCourtId)
  const slots = selectedCourtIndex >= 0 ? allCourtSlots[selectedCourtIndex] : []

  const courtsWithAvailability = courts.map((c, i) => ({
    id: c.id,
    name: c.name,
    surface: c.surface,
    isIndoor: c.isIndoor,
    firstAvailableTime: allCourtSlots[i].find(s => s.available)?.start ?? null,
    hasAvailable: allCourtSlots[i].some(s => s.available),
  }))

  const selectedCourt = courts.find(c => c.id === selectedCourtId) ?? null

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pbCss }} />
      <div className="pb-body">

        {/* TopNav */}
        <nav className="pb-topnav" aria-label="Top navigation">
          <div style={{ display: 'flex', alignItems: 'center', gap: '3rem' }}>
            <Link href="/" className="pb-logo"><BrandMark size={38} color="#c8d4ff" /><BrandWordmark size={19} color="#c8d4ff" /></Link>
            <div className="pb-nav-links">
              <Link href="/clubes" className="pb-nav-link">Clubes</Link>
              <Link href="#" className="pb-nav-link pb-nav-link-active">Reservas</Link>
              <Link href="#" className="pb-nav-link">Ligas</Link>
              <Link href="#" className="pb-nav-link">Jugadores</Link>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <Link href={`/${clubSlug}`} className="pb-user-pill">
              {club.name}
            </Link>
          </div>
        </nav>

        {/* Hero */}
        <section className="pb-hero" aria-label="Court information">
          {club.coverUrl ? (
            <div
              className="pb-hero-bg"
              style={{ backgroundImage: `url(${club.coverUrl})` }}
              aria-hidden="true"
            />
          ) : (
            <div className="pb-hero-bg-grad" aria-hidden="true" />
          )}
          <div className="pb-hero-overlay" aria-hidden="true" />

          <div className="pb-hero-content">
            {selectedCourt && (
              <div className="pb-hero-badge">
                {SURFACE_LABEL[selectedCourt.surface] ?? selectedCourt.surface}
                {' · '}
                {selectedCourt.isIndoor ? 'Indoor' : 'Outdoor'}
              </div>
            )}
            <h1 className="pb-hero-title">{club.name}</h1>
            {club.description && (
              <p className="pb-hero-desc">{club.description}</p>
            )}
            <div className="pb-hero-meta">
              {club.address && (
                <div className="pb-hero-meta-item">
                  <MapPin size={18} color="#b7c4ff" />
                  <span>{club.address}</span>
                </div>
              )}
              <div className="pb-hero-meta-amenities">
                {club.amenities.map(key => {
                  const amenity = AMENITY_MAP[key]
                  if (!amenity) return null
                  const { label, Icon } = amenity
                  return (
                    <div key={key} className="pb-hero-meta-item">
                      <Icon size={18} color="#b7c4ff" />
                      <span>{label}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Mobile amenities strip — below hero, hidden on desktop */}
        {club.amenities.length > 0 && (
          <div className="pb-amenities-mobile" aria-label="Servicios e instalaciones">
            {club.amenities.map(key => {
              const amenity = AMENITY_MAP[key]
              if (!amenity) return null
              const { label, Icon } = amenity
              return (
                <span key={key} className="pb-amenity-mobile-item">
                  <Icon size={13} color="rgba(183,196,255,0.65)" />
                  {label}
                </span>
              )
            })}
          </div>
        )}

        {/* Main booking section */}
        <main className="pb-main">
          <div className="pb-container">
            {courts.length === 0 ? (
              <div style={{
                background: 'rgba(18,33,49,0.40)', border: '1px dashed rgba(183,196,255,0.15)',
                borderRadius: '1rem', padding: '4rem', textAlign: 'center',
              }}>
                <p style={{
                  fontFamily: 'var(--font-montserrat), sans-serif',
                  color: 'rgba(195,197,217,0.40)', fontSize: '.875rem',
                }}>
                  Este club no tiene canchas activas para reservar.
                </p>
              </div>
            ) : (
              <PublicBookingForm
                clubSlug={club.slug}
                courtsWithAvailability={courtsWithAvailability}
                slots={slots}
                prefillName={prefillName}
                prefillPhone={prefillPhone}
                isStaff={isStaff}
              />
            )}
          </div>
        </main>

        {/* Mobile bottom nav */}
        <div className="pb-mobile-nav" aria-label="Mobile navigation">
          <div className="pb-mnav-item pb-mnav-inactive">
            <House size={22} aria-hidden="true" />
            <span className="pb-mnav-label">Inicio</span>
          </div>
          <div className="pb-mnav-item pb-mnav-inactive">
            <MagnifyingGlass size={22} aria-hidden="true" />
            <span className="pb-mnav-label">Buscar</span>
          </div>
          <div className="pb-mnav-fab" aria-hidden="true">
            <Plus size={28} />
          </div>
          <div className="pb-mnav-item pb-mnav-active">
            <CalendarBlank size={22} aria-hidden="true" />
            <span className="pb-mnav-label">Mis Canchas</span>
          </div>
          <div className="pb-mnav-item pb-mnav-inactive">
            <User size={22} aria-hidden="true" />
            <span className="pb-mnav-label">Perfil</span>
          </div>
        </div>

        {/* Desktop floating help */}
        <a href={`/${clubSlug}`} className="pb-fab">
          <Question size={18} aria-hidden="true" />
          <span>¿Necesitas ayuda?</span>
        </a>

        {/* Footer */}
        <footer className="pb-footer">
          <div className="pb-footer-inner">
            <div>
              <p className="pb-footer-logo">AJ Padel Club</p>
              <p className="pb-footer-copy">© 2024 AJ Padel Club. Hecho para el alto rendimiento.</p>
            </div>
            <div className="pb-footer-links">
              <Link href="#" className="pb-footer-link">Privacidad</Link>
              <Link href="#" className="pb-footer-link">Términos</Link>
              <Link href="#" className="pb-footer-link">Soporte</Link>
              <Link href="#" className="pb-footer-link">API</Link>
            </div>
          </div>
        </footer>

      </div>
    </>
  )
}
