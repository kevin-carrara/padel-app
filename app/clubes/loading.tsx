export default function ClubesLoading() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--lv-bg)', display: 'flex', flexDirection: 'column' }}>
      {/* navbar skeleton */}
      <div style={{
        height: '80px', borderBottom: '1px solid var(--lv-border-subtle)',
        background: 'rgba(5,20,36,0.40)', backdropFilter: 'var(--lv-glass)',
        display: 'flex', alignItems: 'center', padding: '0 64px', gap: '3rem',
      }}>
        <div style={{ width: '120px', height: '20px', borderRadius: '6px', background: 'rgba(183,196,255,0.08)' }} />
        <div style={{ display: 'flex', gap: '2rem' }}>
          {[80, 70, 60, 80].map((w, i) => (
            <div key={i} style={{ width: `${w}px`, height: '14px', borderRadius: '4px', background: 'rgba(183,196,255,0.06)' }} />
          ))}
        </div>
      </div>

      {/* content skeleton */}
      <div style={{ flex: 1, maxWidth: '1280px', width: '100%', margin: '0 auto', padding: '8rem 64px 6rem', boxSizing: 'border-box' }}>
        {/* heading */}
        <div style={{ marginBottom: '4rem' }}>
          <div style={{ width: '340px', height: '56px', borderRadius: '8px', background: 'rgba(183,196,255,0.07)', marginBottom: '1rem' }} />
          <div style={{ width: '480px', height: '20px', borderRadius: '4px', background: 'rgba(183,196,255,0.05)' }} />
        </div>

        {/* club card grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} style={{
              borderRadius: '1.5rem', overflow: 'hidden',
              border: '1px solid var(--lv-border)',
              background: 'rgba(39,54,71,0.30)',
              animation: `lv-pulse 1.8s ease-in-out ${i * 100}ms infinite`,
            }}>
              <div style={{ height: '256px', background: 'rgba(183,196,255,0.05)' }} />
              <div style={{ padding: '2rem' }}>
                <div style={{ width: '60%', height: '24px', borderRadius: '6px', background: 'rgba(183,196,255,0.07)', marginBottom: '0.75rem' }} />
                <div style={{ width: '80%', height: '16px', borderRadius: '4px', background: 'rgba(183,196,255,0.05)' }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes lv-pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        @media (max-width: 1023px) {
          .cl-grid { grid-template-columns: repeat(2,1fr) !important; }
        }
        @media (max-width: 767px) {
          .cl-grid { grid-template-columns: 1fr !important; }
        }
      `}} />
    </div>
  )
}
