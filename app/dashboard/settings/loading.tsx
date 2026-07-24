const S = {
  bar: (w: number | string, h: number, r = 6): React.CSSProperties => ({
    width: typeof w === 'number' ? `${w}px` : w, height: `${h}px`, borderRadius: `${r}px`,
    background: 'rgba(183,196,255,0.07)', flexShrink: 0,
  }),
  card: {
    background: 'var(--lv-bg-card)', border: '1px solid var(--lv-border)',
    borderRadius: '1rem', padding: '1.5rem', marginBottom: '1.5rem',
  } as React.CSSProperties,
}

export default function SettingsLoading() {
  return (
    <div style={{ animation: 'lv-pulse 1.8s ease-in-out infinite' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={S.bar(60, 10)} />
        <div style={{ ...S.bar(200, 32), marginTop: '0.5rem' }} />
      </div>

      {/* Club settings card */}
      <div style={S.card}>
        <div style={{ ...S.bar(140, 18), marginBottom: '1.5rem' }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          {[0,1,2,3].map(i => (
            <div key={i}>
              <div style={{ ...S.bar(80, 10), marginBottom: '0.5rem' }} />
              <div style={S.bar('100%', 40, 8)} />
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
          <div style={S.bar(120, 38, 9999)} />
        </div>
      </div>

      {/* Courts panel card */}
      <div style={{ ...S.card, marginBottom: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div style={S.bar(120, 18)} />
          <div style={S.bar(100, 34, 9999)} />
        </div>
        {[0,1,2].map(i => (
          <div key={i} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '1rem 0',
            borderBottom: i < 2 ? '1px solid var(--lv-border-subtle)' : 'none',
          }}>
            <div>
              <div style={S.bar(130, 14)} />
              <div style={{ ...S.bar(90, 10), marginTop: '0.375rem' }} />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <div style={S.bar(60, 30, 8)} />
              <div style={S.bar(60, 30, 8)} />
            </div>
          </div>
        ))}
      </div>

      <style dangerouslySetInnerHTML={{ __html: '@keyframes lv-pulse{0%,100%{opacity:1}50%{opacity:.5}}' }} />
    </div>
  )
}
