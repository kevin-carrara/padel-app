export default function JugadorLoading() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--lv-bg)', display: 'flex' }}>
      {/* sidebar skeleton */}
      <div style={{
        width: '256px', flexShrink: 0,
        background: 'rgba(18,33,49,0.60)',
        borderRight: '1px solid var(--lv-border-subtle)',
        padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '2rem',
      }}>
        <div style={{ width: '120px', height: '24px', borderRadius: '6px', background: 'rgba(183,196,255,0.08)' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} style={{ height: '44px', borderRadius: '8px', background: 'rgba(183,196,255,0.05)' }} />
          ))}
        </div>
      </div>

      {/* main skeleton */}
      <div style={{ flex: 1, padding: '2.5rem 3rem' }}>
        <div style={{ width: '280px', height: '36px', borderRadius: '8px', background: 'rgba(183,196,255,0.07)', marginBottom: '2.5rem' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '2.5rem' }}>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} style={{
              height: '120px', borderRadius: '1rem',
              background: 'rgba(18,33,49,0.55)', border: '1px solid var(--lv-border)',
              animation: `lv-pulse 1.8s ease-in-out ${i * 120}ms infinite`,
            }} />
          ))}
        </div>
        <div style={{ height: '300px', borderRadius: '1rem', background: 'rgba(18,33,49,0.55)', border: '1px solid var(--lv-border)', animation: 'lv-pulse 1.8s ease-in-out infinite' }} />
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes lv-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
      `}} />
    </div>
  )
}
