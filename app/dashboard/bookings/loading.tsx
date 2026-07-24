const S = {
  bar: (w: number | string, h: number, r = 6): React.CSSProperties => ({
    width: typeof w === 'number' ? `${w}px` : w, height: `${h}px`, borderRadius: `${r}px`,
    background: 'rgba(183,196,255,0.07)', flexShrink: 0,
  }),
  card: {
    background: 'var(--lv-bg-card)', border: '1px solid var(--lv-border)',
    borderRadius: '1rem', overflow: 'hidden',
  } as React.CSSProperties,
  row: {
    display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: '1rem',
    padding: '1rem 1.25rem', alignItems: 'center',
    borderBottom: '1px solid var(--lv-border-subtle)',
  } as React.CSSProperties,
}

export default function BookingsLoading() {
  return (
    <div style={{ animation: 'lv-pulse 1.8s ease-in-out infinite' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <div style={S.bar(60, 10)} />
          <div style={{ ...S.bar(160, 32), marginTop: '0.5rem' }} />
        </div>
        <div style={S.bar(100, 38, 9999)} />
      </div>

      {/* Filter chips */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {[100, 90, 110, 95, 85].map((w, i) => (
          <div key={i} style={S.bar(w, 34, 9999)} />
        ))}
      </div>

      {/* Table */}
      <div style={S.card}>
        <div style={{ ...S.row, background: 'rgba(183,196,255,0.04)' }}>
          {[70, 80, 90, 60, 70].map((w, i) => <div key={i} style={S.bar(w, 10)} />)}
        </div>
        {[0,1,2,3,4,5,6,7].map(i => (
          <div key={i} style={{ ...S.row, borderBottom: i < 7 ? '1px solid var(--lv-border-subtle)' : 'none' }}>
            <div><div style={S.bar(110, 14)} /><div style={{ ...S.bar(70, 10), marginTop: '0.375rem' }} /></div>
            <div style={S.bar(80, 14)} />
            <div style={S.bar(100, 12)} />
            <div style={S.bar(60, 14)} />
            <div style={S.bar(72, 22, 9999)} />
          </div>
        ))}
      </div>

      <style dangerouslySetInnerHTML={{ __html: '@keyframes lv-pulse{0%,100%{opacity:1}50%{opacity:.5}}' }} />
    </div>
  )
}
