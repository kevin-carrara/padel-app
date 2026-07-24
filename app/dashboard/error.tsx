'use client'

export default function DashboardError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div style={{
      minHeight: '100vh', background: 'var(--lv-bg)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '2rem',
    }}>
      <div style={{
        maxWidth: '400px', width: '100%', textAlign: 'center',
        background: 'var(--lv-bg-card)', backdropFilter: 'var(--lv-glass)',
        border: '1px solid rgba(255,75,75,0.20)',
        borderRadius: '1.25rem', padding: '2.5rem',
      }}>
        <div style={{
          width: '48px', height: '48px', borderRadius: '14px', margin: '0 auto 1.5rem',
          background: 'rgba(255,75,75,0.12)', border: '1px solid rgba(255,75,75,0.25)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.5rem',
        }}>
          ⚠
        </div>
        <h2 style={{
          fontFamily: 'var(--font-montserrat),sans-serif',
          fontWeight: 800, fontSize: '1.2rem', color: 'var(--lv-text)',
          marginBottom: '0.75rem',
        }}>
          Error en el dashboard
        </h2>
        <p style={{
          fontFamily: 'var(--font-inter),sans-serif',
          fontSize: '0.875rem', color: 'var(--lv-text-muted)', marginBottom: '2rem',
          lineHeight: 1.6,
        }}>
          {error.message ?? 'Ocurrió un error inesperado. Intentá de nuevo.'}
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <button
            onClick={reset}
            style={{
              background: 'var(--lv-action)', color: '#fff',
              fontFamily: 'var(--font-montserrat),sans-serif',
              fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.1em', textTransform: 'uppercase',
              padding: '0.75rem 2rem', borderRadius: '9999px', border: 'none', cursor: 'pointer',
              boxShadow: 'var(--lv-glow-action)', transition: 'filter 0.2s',
            }}
            onMouseEnter={e => (e.currentTarget.style.filter = 'brightness(1.15)')}
            onMouseLeave={e => (e.currentTarget.style.filter = 'brightness(1)')}
          >
            Reintentar
          </button>
          <a
            href="/dashboard"
            style={{
              background: 'transparent', color: 'var(--lv-text-muted)',
              fontFamily: 'var(--font-montserrat),sans-serif',
              fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.1em', textTransform: 'uppercase',
              padding: '0.75rem 2rem', borderRadius: '9999px',
              border: '1px solid var(--lv-border-md)',
              textDecoration: 'none', display: 'inline-flex', alignItems: 'center',
              transition: 'border-color 0.2s',
            }}
          >
            Ir al inicio
          </a>
        </div>
      </div>
    </div>
  )
}
