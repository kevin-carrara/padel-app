import { sk } from '@/lib/sk'

export default function BookingsLoading() {
  return (
    <div className="lv-skeleton">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <div style={sk.bar(60, 10)} />
          <div style={{ ...sk.bar(160, 32), marginTop: '0.5rem' }} />
        </div>
        <div style={sk.bar(100, 38, 9999)} />
      </div>

      {/* Filter chips */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {[100, 90, 110, 95, 85].map((w, i) => (
          <div key={i} style={sk.bar(w, 34, 9999)} />
        ))}
      </div>

      {/* Table */}
      <div style={sk.card({ padding: 0, overflow: 'hidden' })}>
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: '1rem',
          padding: '1rem 1.25rem', background: 'rgba(183,196,255,0.04)', alignItems: 'center',
        }}>
          {[70, 80, 90, 60, 70].map((w, i) => <div key={i} style={sk.bar(w, 10)} />)}
        </div>
        {[0,1,2,3,4,5,6,7].map(i => (
          <div key={i} style={{
            display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: '1rem',
            padding: '1rem 1.25rem', alignItems: 'center',
            borderTop: '1px solid var(--lv-border-subtle)',
          }}>
            <div><div style={sk.bar(110, 14)} /><div style={{ ...sk.bar(70, 10), marginTop: '0.375rem' }} /></div>
            <div style={sk.bar(80, 14)} />
            <div style={sk.bar(100, 12)} />
            <div style={sk.bar(60, 14)} />
            <div style={sk.bar(72, 22, 9999)} />
          </div>
        ))}
      </div>
    </div>
  )
}
