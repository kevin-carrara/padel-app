const S = {
  bar: (w: number | string, h: number, r = 6): React.CSSProperties => ({
    width: typeof w === 'number' ? `${w}px` : w, height: `${h}px`, borderRadius: `${r}px`,
    background: 'rgba(183,196,255,0.07)', flexShrink: 0,
  }),
  card: {
    background: 'var(--lv-bg-card)', border: '1px solid var(--lv-border)',
    borderRadius: '1rem', padding: '1.5rem',
  } as React.CSSProperties,
}

export default function FinancesLoading() {
  return (
    <div style={{ animation: 'lv-pulse 1.8s ease-in-out infinite' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={S.bar(60, 10)} />
        <div style={{ ...S.bar(160, 32), marginTop: '0.5rem' }} />
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem', marginBottom: '2rem' }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{ ...S.card, borderLeft: '4px solid rgba(0,82,255,0.25)' }}>
            <div style={S.bar(80, 10)} />
            <div style={{ ...S.bar(120, 32), marginTop: '0.75rem', marginBottom: '0.5rem' }} />
            <div style={S.bar(90, 12)} />
          </div>
        ))}
      </div>

      {/* Transactions table */}
      <div style={{ marginBottom: '0.75rem' }}><div style={S.bar(200, 18)} /></div>
      <div style={{ ...S.card, padding: 0, overflow: 'hidden' }}>
        {[0,1,2,3,4,5,6,7].map(i => (
          <div key={i} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '0.75rem 1.25rem',
            borderBottom: i < 7 ? '1px solid var(--lv-border-subtle)' : 'none',
          }}>
            <div style={S.bar(180, 14)} />
            <div style={S.bar(80, 14)} />
          </div>
        ))}
      </div>

      <style dangerouslySetInnerHTML={{ __html: '@keyframes lv-pulse{0%,100%{opacity:1}50%{opacity:.5}}' }} />
    </div>
  )
}
