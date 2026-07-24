const S = {
  bar: (w: number | string, h: number, r = 6): React.CSSProperties => ({
    width: typeof w === 'number' ? `${w}px` : w, height: `${h}px`, borderRadius: `${r}px`,
    background: 'rgba(183,196,255,0.07)', flexShrink: 0,
  }),
  card: {
    background: 'var(--lv-bg-card)', border: '1px solid var(--lv-border)',
    borderRadius: '1rem',
  } as React.CSSProperties,
}

export default function CalendarLoading() {
  return (
    <div style={{ animation: 'lv-pulse 1.8s ease-in-out infinite' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <div style={S.bar(60, 10)} />
          <div style={{ ...S.bar(180, 32), marginTop: '0.5rem' }} />
        </div>
        {/* Week nav */}
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <div style={S.bar(34, 34, 8)} />
          <div style={S.bar(140, 14)} />
          <div style={S.bar(34, 34, 8)} />
        </div>
      </div>

      {/* Calendar grid */}
      <div style={S.card}>
        {/* Day headers */}
        <div style={{
          display: 'grid', gridTemplateColumns: '64px repeat(7,1fr)',
          padding: '0.75rem 1rem', borderBottom: '1px solid var(--lv-border-subtle)',
          gap: '0.5rem',
        }}>
          <div />
          {[0,1,2,3,4,5,6].map(i => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem' }}>
              <div style={S.bar(28, 10)} />
              <div style={S.bar(32, 32, 9999)} />
            </div>
          ))}
        </div>

        {/* Time slots */}
        {Array.from({ length: 8 }).map((_, row) => (
          <div key={row} style={{
            display: 'grid', gridTemplateColumns: '64px repeat(7,1fr)',
            gap: '0.5rem', padding: '0 1rem',
            borderBottom: row < 7 ? '1px solid var(--lv-border-subtle)' : 'none',
            minHeight: '56px', alignItems: 'center',
          }}>
            <div style={S.bar(36, 10)} />
            {[0,1,2,3,4,5,6].map(col => (
              <div key={col} style={{
                height: '44px', borderRadius: '6px',
                background: (row === 2 && col === 1) || (row === 4 && col === 3)
                  ? 'rgba(0,82,255,0.15)'
                  : 'transparent',
                border: (row === 2 && col === 1) || (row === 4 && col === 3)
                  ? '1px solid rgba(0,82,255,0.25)'
                  : 'none',
              }} />
            ))}
          </div>
        ))}
      </div>

      <style dangerouslySetInnerHTML={{ __html: '@keyframes lv-pulse{0%,100%{opacity:1}50%{opacity:.5}}' }} />
    </div>
  )
}
