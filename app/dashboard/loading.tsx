const S = {
  bar: (w: number | string, h: number, r = 6): React.CSSProperties => ({
    width: typeof w === 'number' ? `${w}px` : w, height: `${h}px`, borderRadius: `${r}px`,
    background: 'rgba(183,196,255,0.07)', flexShrink: 0,
  }),
  card: {
    background: 'var(--lv-bg-card)', border: '1px solid var(--lv-border)',
    borderRadius: '1rem', padding: '1.25rem',
  } as React.CSSProperties,
  row: {
    display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1rem',
    padding: '1rem 1.25rem', borderBottom: '1px solid var(--lv-border-subtle)',
    alignItems: 'center',
  } as React.CSSProperties,
}

export default function DashboardLoading() {
  return (
    <div style={{ animation: 'lv-pulse 1.8s ease-in-out infinite' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={S.bar(60, 10)} />
        <div style={{ ...S.bar(240, 32), marginTop: '0.5rem' }} />
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem', marginBottom: '2rem' }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={S.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <div style={S.bar(40, 40, 10)} />
              <div style={S.bar(40, 10)} />
            </div>
            <div style={S.bar(80, 36, 6)} />
            <div style={{ ...S.bar(120, 12), marginTop: '0.5rem' }} />
          </div>
        ))}
      </div>

      {/* Action chips */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        {[130, 140, 120].map((w, i) => (
          <div key={i} style={S.bar(w, 38, 9999)} />
        ))}
      </div>

      {/* Table */}
      <div style={{ marginBottom: '0.75rem' }}><div style={S.bar(140, 18)} /></div>
      <div style={{ ...S.card, padding: 0, overflow: 'hidden' }}>
        <div style={{ ...S.row, background: 'rgba(183,196,255,0.04)' }}>
          {[70, 90, 80, 60].map((w, i) => <div key={i} style={S.bar(w, 10)} />)}
        </div>
        {[0,1,2,3,4].map(i => (
          <div key={i} style={S.row}>
            <div><div style={S.bar(110, 14)} /><div style={{ ...S.bar(70, 10), marginTop: '0.375rem' }} /></div>
            <div style={S.bar(80, 14)} />
            <div style={S.bar(100, 12)} />
            <div style={S.bar(72, 22, 9999)} />
          </div>
        ))}
      </div>

      <style dangerouslySetInnerHTML={{ __html: '@keyframes lv-pulse{0%,100%{opacity:1}50%{opacity:.5}}' }} />
    </div>
  )
}
