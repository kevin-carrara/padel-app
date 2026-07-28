'use client'

export default function PublicError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div style={{
      minHeight: '100vh', background: '#051424',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '2rem',
    }}>
      <div style={{
        maxWidth: '400px', width: '100%', textAlign: 'center',
        background: 'rgba(5,20,36,0.80)', backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255,75,75,0.20)',
        borderRadius: '1.25rem', padding: '2.5rem',
      }}>
        <div style={{
          width: '48px', height: '48px', borderRadius: '14px', margin: '0 auto 1.5rem',
          background: 'rgba(255,75,75,0.12)', border: '1px solid rgba(255,75,75,0.25)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.5rem',
        }}>⚠</div>
        <h2 style={{
          fontFamily: 'var(--font-montserrat),sans-serif',
          fontWeight: 800, fontSize: '1.2rem', color: '#d4e4fa', marginBottom: '0.75rem',
        }}>
          Error al cargar el club
        </h2>
        <p style={{
          fontFamily: 'var(--font-inter),sans-serif',
          fontSize: '0.875rem', color: 'rgba(195,197,217,0.70)', marginBottom: '2rem', lineHeight: 1.6,
        }}>
          {error.message ?? 'No pudimos cargar la información del club. Intentá de nuevo.'}
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <button
            onClick={reset}
            style={{
              background: '#0052ff', color: '#fff',
              fontFamily: 'var(--font-montserrat),sans-serif',
              fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.1em', textTransform: 'uppercase',
              padding: '0.75rem 2rem', borderRadius: '9999px', border: 'none', cursor: 'pointer',
              boxShadow: '0 0 20px rgba(0,82,255,0.40)',
            }}
          >
            Reintentar
          </button>
          <a
            href="/clubes"
            style={{
              color: 'rgba(195,197,217,0.60)',
              fontFamily: 'var(--font-montserrat),sans-serif',
              fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.1em', textTransform: 'uppercase',
              padding: '0.75rem 2rem', borderRadius: '9999px',
              border: '1px solid rgba(183,196,255,0.15)',
              textDecoration: 'none', display: 'inline-flex', alignItems: 'center',
            }}
          >
            Ver clubes
          </a>
        </div>
      </div>
    </div>
  )
}
