'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'

type Booking = {
  id: string
  startTimeMs: number
  amount: number
  paidAmount: number | null
  playerName: string
}

const DOW = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const TZ = 'America/Argentina/Buenos_Aires'

function localDay(ms: number) {
  return new Date(ms).toLocaleDateString('sv-SE', { timeZone: TZ }).split('-')[2]
}

export default function FinancesTableFilters({
  bookings,
  year,
  monthIndex,
}: {
  bookings: Booking[]
  year: number
  monthIndex: number
}) {
  const [selectedDay, setSelectedDay] = useState<string | null>(null)
  const [nameFilter, setNameFilter] = useState('')

  const daysWithBookings = useMemo(
    () => new Set(bookings.map(b => localDay(b.startTimeMs))),
    [bookings]
  )

  const filtered = useMemo(
    () => bookings.filter(b => {
      if (selectedDay && localDay(b.startTimeMs) !== selectedDay) return false
      if (nameFilter && !b.playerName.toLowerCase().includes(nameFilter.toLowerCase())) return false
      return true
    }),
    [bookings, selectedDay, nameFilter]
  )

  // Calendar grid (Mon-first)
  const firstDow = (new Date(year, monthIndex, 1).getDay() + 6) % 7
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const cells: (number | null)[] = [
    ...Array(firstDow).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]
  while (cells.length % 7 !== 0) cells.push(null)

  return (
    <div>
      {/* Filters */}
      <div className="fn-filter-row">
        <div className="fn-cal">
          <div className="fn-cal-header">
            {DOW.map(d => <span key={d} className="fn-cal-dow">{d}</span>)}
          </div>
          <div className="fn-cal-grid">
            {cells.map((day, i) => {
              if (!day) return <span key={i} className="fn-cal-cell fn-cal-empty" />
              const dd = String(day).padStart(2, '0')
              const has = daysWithBookings.has(dd)
              const sel = selectedDay === dd
              return (
                <button
                  key={i}
                  type="button"
                  disabled={!has}
                  className={`fn-cal-cell fn-cal-day${has ? ' fn-cal-has' : ' fn-cal-none'}${sel ? ' fn-cal-sel' : ''}`}
                  onClick={() => setSelectedDay(sel ? null : dd)}
                >
                  {day}
                  {has && <span className="fn-cal-dot" />}
                </button>
              )
            })}
          </div>
        </div>

        <input
          className="fn-input"
          type="text"
          placeholder="Buscar por nombre…"
          value={nameFilter}
          onChange={e => setNameFilter(e.target.value)}
        />
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="fn-empty">
          {bookings.length === 0
            ? 'Sin ingresos registrados este mes.'
            : 'Sin resultados para los filtros aplicados.'}
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="fn-table-wrap">
            <table className="fn-table">
              <thead className="fn-thead">
                <tr>
                  <th className="fn-th">Fecha</th>
                  <th className="fn-th">Horario</th>
                  <th className="fn-th">Nombre</th>
                  <th className="fn-th">Estado</th>
                  <th className="fn-th">Total</th>
                  <th className="fn-th"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(row => {
                  const d = new Date(row.startTimeMs)
                  const dateStr = d.toLocaleDateString('es-AR', {
                    weekday: 'short', day: '2-digit', month: 'short', timeZone: TZ,
                  })
                  const timeStr = d.toLocaleTimeString('es-AR', {
                    hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TZ,
                  })
                  const total = `$${(row.paidAmount ?? row.amount).toLocaleString('es-AR')}`
                  return (
                    <tr key={row.id} className="fn-tr">
                      <td className="fn-td fn-td-date">{dateStr}</td>
                      <td className="fn-td fn-td-mono">{timeStr}</td>
                      <td className="fn-td">{row.playerName}</td>
                      <td className="fn-td">
                        <span className="fn-pay-badge" style={{
                          background: 'rgba(0,219,233,0.10)', color: '#00dbe9',
                          borderColor: 'rgba(0,219,233,0.22)',
                        }}>
                          <span className="fn-pay-dot" style={{ background: '#00dbe9' }} />
                          Pagado
                        </span>
                      </td>
                      <td className="fn-td fn-td-amount">{total}</td>
                      <td className="fn-td">
                        <Link href={`/dashboard/bookings/${row.id}`} className="fn-detail-link">
                          Ver →
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="fn-mob-list">
            {filtered.map(row => {
              const d = new Date(row.startTimeMs)
              const dateStr = d.toLocaleDateString('es-AR', {
                weekday: 'short', day: '2-digit', month: 'short', timeZone: TZ,
              })
              const timeStr = d.toLocaleTimeString('es-AR', {
                hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TZ,
              })
              const total = `$${(row.paidAmount ?? row.amount).toLocaleString('es-AR')}`
              const initials = row.playerName.trim().split(' ').slice(0, 2).map(w => w[0]?.toUpperCase() ?? '').join('')
              return (
                <div key={row.id} className="fn-mob-card">
                  <div className="fn-mob-card-top">
                    <div className="fn-mob-avatar">{initials}</div>
                    <div className="fn-mob-info">
                      <span className="fn-mob-name">{row.playerName}</span>
                      <span className="fn-mob-when">{dateStr} · {timeStr}</span>
                    </div>
                    <span className="fn-mob-amount">{total}</span>
                  </div>
                  <div className="fn-mob-card-bot">
                    <span className="fn-pay-badge" style={{
                      background: 'rgba(0,219,233,0.10)', color: '#00dbe9',
                      borderColor: 'rgba(0,219,233,0.22)',
                    }}>
                      <span className="fn-pay-dot" style={{ background: '#00dbe9' }} />
                      Pagado
                    </span>
                    <Link href={`/dashboard/bookings/${row.id}`} className="fn-detail-link">
                      Ver →
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
