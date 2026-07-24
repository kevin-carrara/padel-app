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
              fontSize: 'clamp(2.5rem,8vw,4rem)', fontWeight: 800,
              lineHeight: 1.1, letterSpacing: '-.02em',
              color: '#b7c4ff', marginBottom: '1rem',
            }}>
              Encontrá tu cancha.
            </h1>
            <p style={{
              fontFamily: 'var(--font-inter),sans-serif',
              fontSize: '1.125rem', lineHeight: 1.6, color: '#c3c5d9',
            }}>
              Explorá instalaciones premium de pádel diseñadas para el alto rendimiento y la comunidad.{' '}
              <span style={{ color: 'rgba(195,197,217,0.60)' }}>
                ({clubs.length} club{clubs.length !== 1 ? 's' : ''})
              </span>
            </p>
          </div>

          {/* Search bar */}
          <div style={{
            background: 'rgba(39,54,71,0.40)', backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1px solid rgba(183,196,255,0.15)',
            borderRadius: '1rem', padding: '.5rem',
            display: 'flex', alignItems: 'center',
            boxShadow: '0 8px 32px rgba(0,0,0,0.30)',
            maxWidth: '36rem',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', padding: '0 1rem', flex: 1 }}>
              <MagnifyingGlass size={18} color="#00dbe9" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Nombre de club, ciudad o barrio..."
                aria-label="Buscar clubes"
                style={{
                  background: 'transparent', border: 'none', outline: 'none',
                  color: '#d4e4fa', fontFamily: 'var(--font-inter),sans-serif', fontSize: '1rem',
                  width: '100%',
                }}
              />
            </div>
            <button
              style={{
                background: '#0052ff', color: '#fff',
                fontFamily: 'var(--font-geist-sans),var(--font-inter),sans-serif',
                fontSize: '.75rem', fontWeight: 600, letterSpacing: '.1em', textTransform: 'uppercase',
                padding: '1rem 2rem', borderRadius: '.75rem', border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: '.5rem',
                boxShadow: '0 0 15px rgba(0,82,255,0.40)',
                transition: 'filter .2s',
                minHeight: '44px',
              }}
              onMouseEnter={e => (e.currentTarget.style.filter = 'brightness(1.15)')}
              onMouseLeave={e => (e.currentTarget.style.filter = 'brightness(1)')}
              aria-label="Explorar clubes"
            >
              <span>EXPLORAR</span>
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

            {/* Suggest location card */}
            <div
              className="cd-suggest"
              style={{
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                padding: '3rem', minHeight: '400px',
              }}
            >
              <MapPin size={48} color="#b7c4ff" style={{ marginBottom: '1.5rem', opacity: .7 }} aria-hidden="true" />
              <p style={{
                fontFamily: 'var(--font-montserrat),sans-serif',
                fontSize: '1.5rem', fontWeight: 600, lineHeight: 1.3,
                color: '#d4e4fa', textAlign: 'center', marginBottom: '.5rem',
              }}>
                ¿No encontrás tu club?
              </p>
              <p style={{
                fontFamily: 'var(--font-inter),sans-serif',
                fontSize: '1rem', color: '#c3c5d9', textAlign: 'center', marginBottom: '2rem',
              }}>
                Sugerí una nueva ubicación a nuestra red.
              </p>
              <button
                style={{
                  background: 'transparent', border: '1px solid #b7c4ff',
                  color: '#b7c4ff', borderRadius: '9999px',
                  fontFamily: 'var(--font-geist-sans),var(--font-inter),sans-serif',
                  fontSize: '.75rem', fontWeight: 600, letterSpacing: '.1em', textTransform: 'uppercase',
                  padding: '.75rem 2rem', cursor: 'pointer', minHeight: '44px',
                  transition: 'background .2s, color .2s',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = '#b7c4ff'
                  e.currentTarget.style.color = '#001452'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'transparent'
                  e.currentTarget.style.color = '#b7c4ff'
                }}
              >
                SUGERIR UBICACIÓN
              </button>
            </div>
          </div>
        )}
      </section>
    </>
  )
}
