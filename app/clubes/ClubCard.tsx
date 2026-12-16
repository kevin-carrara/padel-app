'use client'
import type { CSSProperties } from 'react'
import { useRouter } from 'next/navigation'
import { MapPin, Star, CaretRight } from '@phosphor-icons/react'
import { getClubCover, CLUB_LOGO_STYLE } from '@/lib/club-image'
import Image from 'next/image'

export type ClubCardData = {
  id: string
  name: string
  slug: string
  address: string | null
  logoUrl: string | null
  coverUrl: string | null
  courts: { id: string }[]
  hasAvailabilityToday: boolean
  hasAvailabilityThisWeek: boolean
}

type Props = {
  club: ClubCardData
  index: number
  isPlayer: boolean
}

/* ── Status badge config ── */
function StatusBadge({ today, thisWeek, compact }: { today: boolean; thisWeek: boolean; compact?: boolean }) {
  const pad = compact ? '.2rem .5rem' : '.25rem .75rem'
  const size = compact ? '.5625rem' : '.625rem'
  const base: CSSProperties = {
    fontFamily: 'var(--font-geist-sans),var(--font-inter),sans-serif',
    fontSize: size, fontWeight: 600, letterSpacing: '.1em', textTransform: 'uppercase',
    padding: pad, borderRadius: '9999px', whiteSpace: 'nowrap',
  }

  if (today) {
    return (
      <span style={{ ...base, background: 'rgba(0,113,121,1)', color: '#89f5ff', border: '1px solid rgba(0,219,233,0.30)' }}>
        Disponible Hoy
      </span>
    )
  }
  if (thisWeek) {
    return (
      <span style={{ ...base, background: 'rgba(0,65,204,0.25)', color: '#b7c4ff', border: '1px solid rgba(183,196,255,0.30)' }}>
        Disponible Próximos Días
      </span>
    )
  }
  return (
    <span style={{ ...base, background: 'rgba(39,54,71,1)', color: '#c3c5d9', border: '1px solid rgba(67,70,86,1)' }}>
      Sin Turnos Disponibles
    </span>
  )
}

export function ClubCard({ club, index, isPlayer }: Props) {
  const router = useRouter()

  function handleClick() {
    if (!isPlayer) {
      router.push(`/login?next=/${club.slug}/book`)
      return
    }
    router.push(`/${club.slug}/book`)
  }

  const coverUrl = getClubCover(club.slug, club.logoUrl, club.coverUrl)
  const logoStyle = CLUB_LOGO_STYLE[club.slug]

  return (
    <article
      onClick={handleClick}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') handleClick() }}
      tabIndex={0}
      role="button"
      aria-label={`Ver ${club.name}`}
      className="cd-card"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Cover image */}
      <div className="cd-cover" style={{ background: logoStyle?.bg ?? '#0d1c2d' }}>
        <Image
          src={coverUrl}
          alt={club.name}
          referrerPolicy="no-referrer"
          fill
          className="cd-cover-img"
          style={{
            objectFit: logoStyle?.fit ?? 'cover',
            padding: logoStyle?.padding ?? '0',
          }}
        />
        {/* gradient */}
        <div className="cd-cover-grad" aria-hidden="true" />

        {/* Status badge — overlaid on the cover, desktop/tablet only */}
        <div className="cd-badge-overlay">
          <StatusBadge today={club.hasAvailabilityToday} thisWeek={club.hasAvailabilityThisWeek} />
        </div>
      </div>

      {/* Body */}
      <div className="cd-body">
        <div className="cd-body-top">
          <div style={{ minWidth: 0 }}>
            <h3 className="cd-title">
              {club.name}
            </h3>
            {club.address && (
              <div className="cd-address">
                <MapPin size={14} color="#c3c5d9" aria-hidden="true" />
                <span>{club.address}</span>
              </div>
            )}
            {/* Status badge — inline, mobile only */}
            <div className="cd-badge-inline">
              <StatusBadge today={club.hasAvailabilityToday} thisWeek={club.hasAvailabilityThisWeek} compact />
            </div>
          </div>
          {/* Rating — desktop/tablet only */}
          <div className="cd-rating">
            <Star size={18} weight="fill" aria-hidden="true" />
            <span style={{ fontFamily: 'var(--font-montserrat),sans-serif', fontWeight: 700, fontSize: '1rem' }}>4.9</span>
          </div>
        </div>

        {/* Footer row — desktop/tablet only */}
        <div className="cd-footer-row">
          {club.hasAvailabilityThisWeek ? (
            <>
              <div style={{ display: 'flex', marginLeft: '-0.25rem' }}>
                {/* Player avatar stack placeholder */}
                {[0, 1].map(i => (
                  <div key={i} style={{
                    width: '2rem', height: '2rem', borderRadius: '9999px',
                    border: '2px solid #051424',
                    background: 'rgba(18,33,49,1)',
                    marginLeft: i === 0 ? 0 : '-.5rem',
                  }} />
                ))}
                <div style={{
                  width: '2rem', height: '2rem', borderRadius: '9999px',
                  border: '2px solid #051424',
                  background: 'rgba(18,33,49,1)',
                  marginLeft: '-.5rem',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'var(--font-montserrat),sans-serif',
                  fontSize: '.625rem', fontWeight: 700, color: '#c3c5d9',
                }}>
                  +{Math.max(0, club.courts.length * 3 - 2)}
                </div>
              </div>
              <span style={{
                fontFamily: 'var(--font-geist-sans),var(--font-inter),sans-serif',
                fontSize: '.75rem', fontWeight: 600, letterSpacing: '.1em',
                textTransform: 'uppercase', color: '#c3c5d9',
              }}>
                {isPlayer ? 'Reservar →' : 'Jugando Ahora'}
              </span>
            </>
          ) : (
            <button
              onClick={e => e.stopPropagation()}
              style={{
                flex: 1, padding: '.75rem',
                background: 'rgba(67,70,86,0.20)',
                border: 'none', borderRadius: '.75rem', cursor: 'default',
                fontFamily: 'var(--font-geist-sans),var(--font-inter),sans-serif',
                fontSize: '.75rem', fontWeight: 600, letterSpacing: '.1em',
                textTransform: 'uppercase', color: '#d4e4fa',
              }}
            >
              Avisarme
            </button>
          )}
        </div>
      </div>

      {/* Tap arrow — mobile only */}
      <CaretRight size={18} className="cd-arrow" color="#c3c5d9" aria-hidden="true" />
    </article>
  )
}
