import { sk } from '@/lib/sk'

export default function CalendarLoading() {
  return (
    <div className="lv-skeleton">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <div style={sk.bar(60, 10)} />
          <div style={{ ...sk.bar(180, 32), marginTop: '0.5rem' }} />
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <div style={sk.bar(34, 34, 8)} />
          <div style={sk.bar(140, 14)} />
          <div style={sk.bar(34, 34, 8)} />
        </div>
      </div>

      {/* Calendar grid */}
      <div style={sk.card()}>
        <div style={{
          display: 'grid', gridTemplateColumns: '64px repeat(7,1fr)',
          padding: '0.75rem 1rem', borderBottom: '1px solid var(--lv-border-subtle)', gap: '0.5rem',
        }}>
          <div />
          {[0,1,2,3,4,5,6].map(i => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem' }}>
              <div style={sk.bar(28, 10)} />
              <div style={sk.bar(32, 32, 9999)} />
            </div>
          ))}
        </div>

        {Array.from({ length: 8 }).map((_, row) => (
          <div key={row} style={{
            display: 'grid', gridTemplateColumns: '64px repeat(7,1fr)',
            gap: '0.5rem', padding: '0 1rem',
            borderTop: row > 0 ? '1px solid var(--lv-border-subtle)' : 'none',
            minHeight: '56px', alignItems: 'center',
          }}>
            <div style={sk.bar(36, 10)} />
            {[0,1,2,3,4,5,6].map(col => (
              <div key={col} style={{
                height: '44px', borderRadius: '6px',
                background: (row === 2 && col === 1) || (row === 4 && col === 3)
                  ? 'rgba(0,82,255,0.15)' : 'transparent',
                border: (row === 2 && col === 1) || (row === 4 && col === 3)
                  ? '1px solid rgba(0,82,255,0.25)' : 'none',
              }} />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
