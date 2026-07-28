import { sk } from '@/lib/sk'

export default function SettingsLoading() {
  return (
    <div className="lv-skeleton">
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={sk.bar(60, 10)} />
        <div style={{ ...sk.bar(200, 32), marginTop: '0.5rem' }} />
      </div>

      {/* Club settings card */}
      <div style={sk.card({ padding: '1.5rem', marginBottom: '1.5rem' })}>
        <div style={{ ...sk.bar(140, 18), marginBottom: '1.5rem' }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          {[0,1,2,3].map(i => (
            <div key={i}>
              <div style={{ ...sk.bar(80, 10), marginBottom: '0.5rem' }} />
              <div style={sk.bar('100%', 40, 8)} />
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
          <div style={sk.bar(120, 38, 9999)} />
        </div>
      </div>

      {/* Courts panel card */}
      <div style={sk.card({ padding: '1.5rem' })}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div style={sk.bar(120, 18)} />
          <div style={sk.bar(100, 34, 9999)} />
        </div>
        {[0,1,2].map(i => (
          <div key={i} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '1rem 0',
            borderBottom: i < 2 ? '1px solid var(--lv-border-subtle)' : 'none',
          }}>
            <div>
              <div style={sk.bar(130, 14)} />
              <div style={{ ...sk.bar(90, 10), marginTop: '0.375rem' }} />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <div style={sk.bar(60, 30, 8)} />
              <div style={sk.bar(60, 30, 8)} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
