import { prisma } from '@/lib/db/prisma'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { TrendUp, TrendDown, DownloadSimple } from '@phosphor-icons/react/dist/ssr'

export const dynamic = 'force-dynamic'

const fnCss = `
  /* ── Finances · Luminous Velocity ── */
  @keyframes fn-fadein {
    from { opacity: 0; transform: translateY(12px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .fn-page { animation: fn-fadein .30s ease both; }

  .fn-controls {
    display: flex; align-items: center; gap: .75rem; flex-wrap: wrap; margin-top: 1.5rem;
  }
  .fn-period-group {
    display: inline-flex;
    background: rgba(39,54,71,0.40); border: 1px solid rgba(183,196,255,0.09);
    border-radius: .875rem; padding: .1875rem; gap: .125rem;
  }
  .fn-period-btn {
    padding: .35rem .875rem; border-radius: .65rem; border: none; cursor: default;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6125rem; font-weight: 700; letter-spacing: .08em;
    background: transparent; color: rgba(195,197,217,0.40); white-space: nowrap;
  }
  .fn-period-active {
    background: rgba(0,82,255,0.22); color: #b7c4ff;
    box-shadow: 0 0 12px rgba(0,82,255,0.18);
  }
  .fn-vdiv { width: 1px; height: 22px; background: rgba(183,196,255,0.07); flex-shrink: 0; }
  .fn-select {
    padding: .375rem .875rem; border-radius: .875rem;
    background: rgba(39,54,71,0.40); border: 1px solid rgba(183,196,255,0.09);
    color: rgba(195,197,217,0.45); cursor: default; outline: none;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6125rem; font-weight: 600;
  }
  .fn-export-btn {
    margin-left: auto; display: inline-flex; align-items: center; gap: .4rem;
    padding: .375rem .875rem; border-radius: .875rem;
    background: rgba(183,196,255,0.05); border: 1px solid rgba(183,196,255,0.12);
    color: rgba(195,197,217,0.38);
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5625rem; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;
    cursor: not-allowed; opacity: .65;
  }

  /* KPI Grid */
  .fn-kpi-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem; margin-bottom: 2rem;
  }
  @media (min-width: 640px)  { .fn-kpi-grid { grid-template-columns: repeat(3, 1fr); } }
  @media (min-width: 1100px) { .fn-kpi-grid { grid-template-columns: repeat(5, 1fr); } }

  .fn-kpi-card {
    background: rgba(5,20,36,0.40);
    backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(183,196,255,0.10);
    border-top-color: rgba(183,196,255,0.18); border-left-color: rgba(183,196,255,0.15);
    border-radius: 1.25rem; padding: 1.25rem 1.5rem;
    position: relative; overflow: hidden; transition: border-color .2s, box-shadow .2s;
  }
  .fn-kpi-card:hover {
    border-color: rgba(0,82,255,0.22);
    box-shadow: 0 0 24px rgba(0,82,255,0.08);
  }
  .fn-kpi-glow {
    position: absolute; bottom: -40px; right: -40px;
    width: 100px; height: 100px; border-radius: 9999px;
    filter: blur(32px); pointer-events: none;
  }
  .fn-kpi-badge {
    position: absolute; top: .875rem; right: .875rem;
    display: inline-flex; align-items: center; gap: .25rem;
    padding: .15rem .5rem; border-radius: .25rem; border: 1px solid;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .4375rem; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;
  }
  .fn-kpi-label {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .4375rem; font-weight: 700; letter-spacing: .18em; text-transform: uppercase;
    color: rgba(195,197,217,0.38); margin: 0 0 .75rem;
  }
  .fn-kpi-value {
    font-family: var(--font-montserrat), sans-serif; font-weight: 800;
    font-size: 1.625rem; letter-spacing: -.025em; margin: 0 0 .3rem; line-height: 1;
  }
  .fn-kpi-sub {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6875rem; color: rgba(195,197,217,0.38); margin: 0;
  }
  .fn-kpi-trend {
    display: inline-flex; align-items: center; gap: .3rem; margin-top: .5rem;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .625rem; font-weight: 700;
  }

  /* Chart */
  .fn-chart-wrap {
    background: rgba(5,20,36,0.40);
    backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(183,196,255,0.10); border-top-color: rgba(183,196,255,0.18);
    border-radius: 1.5rem; padding: 1.75rem; margin-bottom: 2rem;
  }
  .fn-chart-top {
    display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 1.5rem; gap: 1rem; flex-wrap: wrap;
  }
  .fn-chart-title {
    font-family: var(--font-montserrat), sans-serif; font-weight: 700;
    font-size: 1.0625rem; color: #d4e4fa; margin: 0;
  }
  .fn-chart-meta {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5625rem; color: rgba(195,197,217,0.35); font-weight: 700;
    letter-spacing: .1em; text-transform: uppercase;
  }
  .fn-chart-area {
    height: 120px; display: flex; align-items: flex-end; gap: 3px;
    border-bottom: 1px solid rgba(183,196,255,0.07);
  }
  .fn-bar {
    flex: 1; min-width: 3px; border-radius: 3px 3px 0 0; min-height: 3px;
    background: linear-gradient(to top, rgba(0,82,255,0.65), rgba(0,219,233,0.38));
    transition: opacity .15s;
  }
  .fn-bar:hover { opacity: .65; }
  .fn-chart-empty {
    height: 120px; display: flex; align-items: center; justify-content: center;
    border: 1.5px dashed rgba(183,196,255,0.10); border-radius: 1rem;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; color: rgba(195,197,217,0.25);
  }

  /* Table */
  .fn-table-card {
    background: rgba(5,20,36,0.40);
    backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(183,196,255,0.10); border-top-color: rgba(183,196,255,0.18);
    border-radius: 1.5rem; overflow: hidden;
  }
  .fn-table-top {
    display: flex; align-items: center; justify-content: space-between;
    padding: 1.5rem 1.75rem 1.25rem; flex-wrap: wrap; gap: .5rem;
  }
  .fn-table-title {
    font-family: var(--font-montserrat), sans-serif; font-weight: 700;
    font-size: 1.0625rem; color: #d4e4fa; margin: 0;
  }
  .fn-table-meta {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5625rem; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;
    color: rgba(195,197,217,0.30);
  }
  .fn-table { width: 100%; border-collapse: collapse; }
  .fn-thead { background: rgba(39,54,71,0.28); }
  .fn-th {
    padding: .5rem 1.25rem;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .4375rem; font-weight: 700; letter-spacing: .18em; text-transform: uppercase;
    color: rgba(195,197,217,0.28); text-align: left;
    border-bottom: 1px solid rgba(183,196,255,0.06);
  }
  .fn-th:first-child { padding-left: 1.75rem; }
  .fn-th:last-child  { padding-right: 1.75rem; text-align: right; }
  .fn-td {
    padding: .875rem 1.25rem;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .8125rem; color: rgba(195,197,217,0.65);
    border-bottom: 1px solid rgba(183,196,255,0.04);
    vertical-align: middle;
  }
  .fn-td:first-child { padding-left: 1.75rem; }
  .fn-td:last-child  { padding-right: 1.75rem; text-align: right; }
  .fn-tr:hover .fn-td { background: rgba(183,196,255,0.02); }
  .fn-tr:last-child .fn-td { border-bottom: none; }
  .fn-td-date  { color: #d4e4fa !important; font-weight: 500; }
  .fn-td-mono  { font-feature-settings: "tnum"; }
  .fn-td-amount {
    font-family: var(--font-montserrat), sans-serif !important;
    font-weight: 700 !important; font-size: .9375rem !important; color: #b7c4ff !important;
  }
  .fn-pay-badge {
    display: inline-flex; align-items: center; gap: .3rem;
    padding: .2rem .625rem; border-radius: .375rem; border: 1px solid;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .4375rem; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;
    white-space: nowrap;
  }
  .fn-pay-dot { width: 5px; height: 5px; border-radius: 9999px; flex-shrink: 0; }
  .fn-empty {
    padding: 3.5rem 2rem; text-align: center;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .875rem; color: rgba(195,197,217,0.25);
  }
`

export default async function FinancesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const profile = await prisma.profile.findUnique({ where: { id: user.id } })
  if (!profile?.clubId) redirect('/dashboard')

  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0)

  const [thisMonth, lastMonth, allTime, bookingsByDay] = await Promise.all([
    prisma.booking.aggregate({ where: { clubId: profile.clubId, status: 'confirmed', startTime: { gte: monthStart } }, _sum: { amount: true }, _count: true }),
    prisma.booking.aggregate({ where: { clubId: profile.clubId, status: 'confirmed', startTime: { gte: lastMonthStart, lte: lastMonthEnd } }, _sum: { amount: true }, _count: true }),
    prisma.booking.aggregate({ where: { clubId: profile.clubId, status: 'confirmed' }, _sum: { amount: true }, _count: true }),
    prisma.booking.groupBy({
      by: ['startTime'],
      where: { clubId: profile.clubId, status: 'confirmed', startTime: { gte: monthStart } },
      _sum: { amount: true },
      orderBy: { startTime: 'asc' },
    }),
  ])

  const thisMonthRevenue = Number(thisMonth._sum.amount ?? 0)
  const lastMonthRevenue = Number(lastMonth._sum.amount ?? 0)
  const allTimeRevenue = Number(allTime._sum.amount ?? 0)
  const growth = lastMonthRevenue > 0 ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 : 0

  const maxAmount = bookingsByDay.length > 0
    ? Math.max(...bookingsByDay.map(r => Number(r._sum.amount ?? 0)))
    : 0

  const monthLabel = now.toLocaleDateString('es-AR', {
    month: 'long', year: 'numeric', timeZone: 'America/Argentina/Buenos_Aires',
  })

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: fnCss }} />
      <div className="fn-page">

        {/* ── Header ── */}
        <div style={{ marginBottom: '2.5rem' }}>
          <p style={{
            fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
            fontSize: '.4375rem', fontWeight: 700, letterSpacing: '.22em', textTransform: 'uppercase',
            color: 'rgba(195,197,217,0.35)', margin: '0 0 .5rem',
          }}>
            Análisis
          </p>
          <h1 style={{
            fontFamily: 'var(--font-montserrat), sans-serif',
            fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', fontWeight: 800,
            color: '#d4e4fa', letterSpacing: '-.03em', margin: '0 0 .25rem',
          }}>
            Finanzas
          </h1>
          <p style={{
            fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
            fontSize: '.875rem', color: 'rgba(195,197,217,0.40)', margin: 0,
            textTransform: 'capitalize',
          }}>
            {monthLabel}
          </p>

          {/* Controls */}
          <div className="fn-controls">
            <div className="fn-period-group">
              <button className="fn-period-btn fn-period-active">Este mes</button>
              <button className="fn-period-btn">Mes anterior</button>
              <button className="fn-period-btn">Rango</button>
            </div>
            <div className="fn-vdiv" />
            <select className="fn-select" disabled>
              <option>Todas las canchas</option>
            </select>
            <button className="fn-export-btn" disabled title="Próximamente">
              <DownloadSimple size={12} weight="bold" />
              Exportar
            </button>
          </div>
        </div>

        {/* ── KPI Grid ── */}
        <div className="fn-kpi-grid">

          {/* Este mes */}
          <div className="fn-kpi-card">
            <div className="fn-kpi-glow" style={{ background: 'rgba(0,219,233,0.15)' }} aria-hidden="true" />
            {growth !== 0 && (
              <span className="fn-kpi-badge" style={{
                background: growth > 0 ? 'rgba(0,219,233,0.10)' : 'rgba(255,107,107,0.10)',
                color: growth > 0 ? '#00dbe9' : '#ff6b6b',
                borderColor: growth > 0 ? 'rgba(0,219,233,0.22)' : 'rgba(255,107,107,0.22)',
              }}>
                {growth > 0
                  ? <TrendUp size={9} weight="bold" />
                  : <TrendDown size={9} weight="bold" />}
                {growth > 0 ? '+' : ''}{growth.toFixed(0)}%
              </span>
            )}
            <p className="fn-kpi-label">Este mes</p>
            <p className="fn-kpi-value" style={{ color: '#00dbe9' }}>
              ${thisMonthRevenue.toLocaleString('es-AR')}
            </p>
            <p className="fn-kpi-sub">{thisMonth._count} reservas confirmadas</p>
            {growth !== 0 && (
              <span className="fn-kpi-trend" style={{ color: growth > 0 ? '#00dbe9' : '#ff6b6b' }}>
                {growth > 0 ? <TrendUp size={11} /> : <TrendDown size={11} />}
                {growth > 0 ? '+' : ''}{growth.toFixed(1)}% vs mes anterior
              </span>
            )}
          </div>

          {/* Mes anterior */}
          <div className="fn-kpi-card">
            <div className="fn-kpi-glow" style={{ background: 'rgba(183,196,255,0.08)' }} aria-hidden="true" />
            <p className="fn-kpi-label">Mes anterior</p>
            <p className="fn-kpi-value" style={{ color: '#b7c4ff' }}>
              ${lastMonthRevenue.toLocaleString('es-AR')}
            </p>
            <p className="fn-kpi-sub">{lastMonth._count} reservas</p>
          </div>

          {/* Variación */}
          <div className="fn-kpi-card">
            <div
              className="fn-kpi-glow"
              style={{ background: growth >= 0 ? 'rgba(0,219,233,0.10)' : 'rgba(255,107,107,0.10)' }}
              aria-hidden="true"
            />
            <p className="fn-kpi-label">Variación</p>
            <p className="fn-kpi-value" style={{ color: growth >= 0 ? '#00dbe9' : '#ff6b6b' }}>
              {growth > 0 ? '+' : ''}{growth.toFixed(1)}%
            </p>
            <p className="fn-kpi-sub">respecto al mes anterior</p>
          </div>

          {/* Pendiente de cobro (mock) */}
          <div className="fn-kpi-card">
            <div className="fn-kpi-glow" style={{ background: 'rgba(245,158,11,0.08)' }} aria-hidden="true" />
            <span className="fn-kpi-badge" style={{
              background: 'rgba(245,158,11,0.08)',
              color: 'rgba(245,158,11,0.60)',
              borderColor: 'rgba(245,158,11,0.18)',
              fontSize: '.4rem',
            }}>
              Próximamente
            </span>
            <p className="fn-kpi-label">Pendiente cobro</p>
            <p className="fn-kpi-value" style={{ color: '#f59e0b' }}>$0</p>
            <p className="fn-kpi-sub">sin datos disponibles</p>
          </div>

          {/* Total histórico */}
          <div className="fn-kpi-card">
            <div className="fn-kpi-glow" style={{ background: 'rgba(0,82,255,0.10)' }} aria-hidden="true" />
            <p className="fn-kpi-label">Total histórico</p>
            <p className="fn-kpi-value" style={{ color: '#d4e4fa' }}>
              ${allTimeRevenue.toLocaleString('es-AR')}
            </p>
            <p className="fn-kpi-sub">{allTime._count} reservas totales</p>
          </div>
        </div>

        {/* ── Chart ── */}
        <div className="fn-chart-wrap">
          <div className="fn-chart-top">
            <h2 className="fn-chart-title">Ingresos del mes</h2>
            <span className="fn-chart-meta">{bookingsByDay.length} turnos</span>
          </div>
          {bookingsByDay.length > 0 ? (
            <div className="fn-chart-area">
              {bookingsByDay.map((row, i) => {
                const h = maxAmount > 0 ? (Number(row._sum.amount ?? 0) / maxAmount) * 100 : 0
                return (
                  <div
                    key={i}
                    className="fn-bar"
                    title={`$${Number(row._sum.amount ?? 0).toLocaleString('es-AR')}`}
                    style={{ height: `${Math.max(h, 3)}%` }}
                  />
                )
              })}
            </div>
          ) : (
            <div className="fn-chart-empty">Sin ingresos registrados este mes</div>
          )}
        </div>

        {/* ── Daily Table ── */}
        <div className="fn-table-card">
          <div className="fn-table-top">
            <h2 className="fn-table-title">Detalle de turnos</h2>
            <span className="fn-table-meta" style={{ textTransform: 'capitalize' }}>{monthLabel}</span>
          </div>
          {bookingsByDay.length === 0 ? (
            <div className="fn-empty">Sin ingresos registrados este mes.</div>
          ) : (
            <table className="fn-table">
              <thead className="fn-thead">
                <tr>
                  <th className="fn-th">Fecha</th>
                  <th className="fn-th">Horario</th>
                  <th className="fn-th">Ingreso base</th>
                  <th className="fn-th">Estado</th>
                  <th className="fn-th">Total</th>
                </tr>
              </thead>
              <tbody>
                {bookingsByDay.map((row, i) => {
                  const d = new Date(row.startTime)
                  const dateStr = d.toLocaleDateString('es-AR', {
                    weekday: 'short', day: '2-digit', month: 'short',
                    timeZone: 'America/Argentina/Buenos_Aires',
                  })
                  const timeStr = d.toLocaleTimeString('es-AR', {
                    hour: '2-digit', minute: '2-digit', hour12: false,
                    timeZone: 'America/Argentina/Buenos_Aires',
                  })
                  const amt = Number(row._sum.amount ?? 0)
                  const amtStr = `$${amt.toLocaleString('es-AR')}`
                  return (
                    <tr key={i} className="fn-tr">
                      <td className="fn-td fn-td-date">{dateStr}</td>
                      <td className="fn-td fn-td-mono">{timeStr}</td>
                      <td className="fn-td fn-td-amount">{amtStr}</td>
                      <td className="fn-td">
                        <span className="fn-pay-badge" style={{
                          background: 'rgba(0,219,233,0.10)',
                          color: '#00dbe9',
                          borderColor: 'rgba(0,219,233,0.22)',
                        }}>
                          <span className="fn-pay-dot" style={{ background: '#00dbe9' }} />
                          Pagado
                        </span>
                      </td>
                      <td className="fn-td fn-td-amount">{amtStr}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>

      </div>
    </>
  )
}
