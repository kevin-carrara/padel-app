'use client'
import { useState, useMemo } from 'react'
import { MagnifyingGlass, MapPin } from '@phosphor-icons/react'
import { ClubCard, type ClubCardData } from './ClubCard'

type Props = {
  clubs: ClubCardData[]
  isPlayer: boolean
}

export function ClubDirectory({ clubs, isPlayer }: Props) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return clubs
    return clubs.filter(c =>
      c.name.toLowerCase().includes(q) ||
      (c.address?.toLowerCase().includes(q) ?? false)
    )
  }, [clubs, query])

  return (
    <>
      {/* ── Search & Filter Header ── */}
      <section style={{ marginBottom: '4rem', position: 'relative', zIndex: 10 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div style={{ maxWidth: '42rem' }}>
            <h1 style={{
              fontFamily: 'var(--font-montserrat),sans-serif',
              fontSize: 'clamp(2rem,6vw,2.75rem)', fontWeight: 800,
              lineHeight: 1.1, letterSpacing: '-.02em',
              color: '#b7c4ff', marginBottom: '1rem',
            }}>
              Encontrá tu cancha.
            </h1>
            <p style={{
              fontFamily: 'var(--font-inter),sans-serif',
              fontSize: '1.125rem', lineHeight: 1.6, color: '#c3c5d9',
            }}>
              Buscá instalaciones premium de pádel diseñadas para el alto rendimiento y la comunidad.{' '}
              <span style={{ color: 'rgba(195,197,217,0.60)' }}>
                ({clubs.length} club{clubs.length !== 1 ? 's' : ''})
              </span>
            </p>
          </div>

          {/* Search bar */}
          <div className="cd-search-bar">
            <div className="cd-search-input-wrap">
              <MagnifyingGlass size={18} color="#00dbe9" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Nombre de club, ciudad o barrio..."
                aria-label="Buscar clubes"
                className="cd-search-input"
              />
            </div>
            <button className="cd-search-btn" aria-label="Buscar clubes">
              <span>BUSCAR</span>
            </button>
          </div>
        </div>
      </section>

      {/* ── Club Grid ── */}
      <section aria-label="Directorio de clubes" style={{ position: 'relative', zIndex: 10 }}>
        {filtered.length === 0 && query ? (
          <div style={{
            background: 'rgba(39,54,71,0.40)', backdropFilter: 'blur(16px)',
            border: '1px solid rgba(183,196,255,0.15)',
            borderRadius: '1.5rem', padding: '4rem', textAlign: 'center',
          }}>
            <MapPin size={40} color="#c3c5d9" style={{ margin: '0 auto 1rem' }} aria-hidden="true" />
            <p style={{ fontFamily: 'var(--font-montserrat),sans-serif', fontSize: '1.25rem', fontWeight: 600, color: '#d4e4fa', marginBottom: '.5rem' }}>
              Sin resultados para &ldquo;{query}&rdquo;
            </p>
            <p style={{ fontFamily: 'var(--font-inter),sans-serif', color: '#c3c5d9' }}>
              Probá con otro nombre o ubicación.
            </p>
          </div>
        ) : (
          <div className="cd-grid">
            {filtered.map((club, i) => (
              <ClubCard key={club.id} club={club} index={i} isPlayer={isPlayer} />
            ))}
          </div>
        )}
      </section>
    </>
  )
}
