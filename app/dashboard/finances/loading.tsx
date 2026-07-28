import { sk } from '@/lib/sk'

export default function FinancesLoading() {
  return (
    <div className="lv-skeleton">
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={sk.bar(60, 10)} />
        <div style={{ ...sk.bar(160, 32), marginTop: '0.5rem' }} />
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem', marginBottom: '2rem' }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={sk.card({ padding: '1.5rem', borderLeft: '4px solid rgba(0,82,255,0.25)' })}>
            <div style={sk.bar(80, 10)} />
            <div style={{ ...sk.bar(120, 32), marginTop: '0.75rem', marginBottom: '0.5rem' }} />
            <div style={sk.bar(90, 12)} />
          </div>
        ))}
      </div>

      {/* Transactions table */}
      <div style={{ marginBottom: '0.75rem' }}><div style={sk.bar(200, 18)} /></div>
      <div style={sk.card({ padding: 0, overflow: 'hidden' })}>
        {[0,1,2,3,4,5,6,7].map(i => (
          <div key={i} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '0.75rem 1.25rem',
            borderBottom: i < 7 ? '1px solid var(--lv-border-subtle)' : 'none',
          }}>
            <div style={sk.bar(180, 14)} />
            <div style={sk.bar(80, 14)} />
          </div>
        ))}
      </div>
    </div>
  )
}
