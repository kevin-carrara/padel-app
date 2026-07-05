'use client'
import { useRouter } from 'next/navigation'
import { MapPin, Star } from '@phosphor-icons/react'
import { getClubCover, CLUB_LOGO_STYLE } from '@/lib/club-image'

export type ClubCardData = {
  id: string
  name: string
  slug: string
  address: string | null
  logoUrl: string | null
  coverUrl: string | null
  courts: { id: string }[]
  hasAvailabilityToday: boolean
}

type Props = {
  club: ClubCardData
  index: number
  isPlayer: boolean
}

/* ── Status badge config ── */
function StatusBadge({ available, courtCount }: { available: boolean; courtCount: number }) {
  if (!available) {
    return (
      <span style={{
        background: 'rgba(39,54,71,1)', color: '#c3c5d9',
        fontFamily: 'var(--font-geist-sans),var(--font-inter),sans-serif',
        fontSize: '.625rem', fontWeight: 600, letterSpacing: '.1em', textTransform: 'uppercase',
        padding: '.25rem .75rem', borderRadius: '9999px',
        border: '1px solid rgba(67,70,86,1)',
      }}>
        Booked Out
      </span>
    )
  }
  if (courtCount <= 2) {
    return (
      <span style={{
        background: 'rgba(0,113,121,1)', color: '#89f5ff',
        fontFamily: 'var(--font-geist-sans),var(--font-inter),sans-serif',
        fontSize: '.625rem', fontWeight: 600, letterSpacing: '.1em', textTransform: 'uppercase',
        padding: '.25rem .75rem', borderRadius: '9999px',
        border: '1px solid rgba(0,219,233,0.30)',
      }}>
        {courtCount} Court{courtCount !== 1 ? 's' : ''} Left
      </span>
    )
  }
  return (
    <span style={{
      background: 'rgba(0,113,121,1)', color: '#89f5ff',
      fontFamily: 'var(--font-geist-sans),var(--font-inter),sans-serif',
      fontSize: '.625rem', fontWeight: 600, letterSpacing: '.1em', textTransform: 'uppercase',
      padding: '.25rem .75rem', borderRadius: '9999px',
      border: '1px solid rgba(0,219,233,0.30)',
    }}>
      Available Now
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
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={coverUrl}
          alt={club.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="cd-cover-img"
          style={{
            objectFit: logoStyle?.fit ?? 'cover',
            padding: logoStyle?.padding ?? '0',
          }}
        />
        {/* gradient */}
        <div className="cd-cover-grad" aria-hidden="true" />

        {/* Status badge */}
        <div style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', zIndex: 2 }}>
          <StatusBadge
            available={club.hasAvailabilityToday}
            courtCount={club.courts.length}
          />
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
          <div>
            <h3 style={{
              fontFamily: 'var(--font-montserrat),sans-serif',
              fontSize: '1.5rem', fontWeight: 600, lineHeight: 1.3,
              color: '#b7c4ff', marginBottom: '.25rem',
            }}>
              {club.name}
            </h3>
            {club.address && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '.25rem', color: '#c3c5d9', fontFamily: 'var(--font-inter),sans-serif', fontSize: '1rem' }}>
                <MapPin size={14} color="#c3c5d9" aria-hidden="true" />
                <span>{club.address}</span>
              </div>
            )}
          </div>
          {/* Rating */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '.25rem', color: '#00dbe9' }}>
            <Star size={18} weight="fill" aria-hidden="true" />
            <span style={{ fontFamily: 'var(--font-montserrat),sans-serif', fontWeight: 700, fontSize: '1rem' }}>4.9</span>
          </div>
        </div>

        {/* Footer row */}
        <div style={{
          paddingTop: '1.5rem',
          borderTop: '1px solid rgba(67,70,86,0.10)',
          display: 'flex', alignItems: 'center', gap: '1rem',
        }}>
          {club.hasAvailabilityToday ? (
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
                {isPlayer ? 'Reservar →' : 'Players Here Now'}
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
              Notify Me
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
