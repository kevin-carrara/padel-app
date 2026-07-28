import { sk } from '@/lib/sk'

export default function DashboardLoading() {
  return (
    <div className="lv-skeleton">
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={sk.bar(60, 10)} />
        <div style={{ ...sk.bar(240, 32), marginTop: '0.5rem' }} />
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem', marginBottom: '2rem' }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={sk.card({ padding: '1.25rem' })}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <div style={sk.bar(40, 40, 10)} />
              <div style={sk.bar(40, 10)} />
            </div>
            <div style={sk.bar(80, 36)} />
            <div style={{ ...sk.bar(120, 12), marginTop: '0.5rem' }} />
          </div>
        ))}
      </div>

      {/* Action chips */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        {[130, 140, 120].map((w, i) => (
          <div key={i} style={sk.bar(w, 38, 9999)} />
        ))}
      </div>

      {/* Table */}
      <div style={{ marginBottom: '0.75rem' }}><div style={sk.bar(140, 18)} /></div>
      <div style={sk.card({ padding: 0, overflow: 'hidden' })}>
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1rem',
          padding: '1rem 1.25rem', background: 'rgba(183,196,255,0.04)',
          alignItems: 'center',
        }}>
          {[70, 90, 80, 60].map((w, i) => <div key={i} style={sk.bar(w, 10)} />)}
        </div>
        {[0,1,2,3,4].map(i => (
          <div key={i} style={{
            display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1rem',
            padding: '1rem 1.25rem', alignItems: 'center',
            borderTop: '1px solid var(--lv-border-subtle)',
          }}>
            <div><div style={sk.bar(110, 14)} /><div style={{ ...sk.bar(70, 10), marginTop: '0.375rem' }} /></div>
            <div style={sk.bar(80, 14)} />
            <div style={sk.bar(100, 12)} />
            <div style={sk.bar(72, 22, 9999)} />
          </div>
        ))}
      </div>
    </div>
  )
}
