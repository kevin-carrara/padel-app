'use client'

import { useRouter } from 'next/navigation'

type Month = { value: string; label: string }

export default function FinancesPeriodControls({
  isCurrentMonth,
  isPrevMonth,
  prevMonthParam,
  currentMonthParam,
  availableMonths,
}: {
  isCurrentMonth: boolean
  isPrevMonth: boolean
  prevMonthParam: string
  currentMonthParam: string
  availableMonths: Month[]
}) {
  const router = useRouter()

  return (
    <div className="fn-period-group">
      <button
        className={`fn-period-btn fn-period-btn-active${isCurrentMonth ? ' fn-period-active' : ''}`}
        onClick={() => router.push('/dashboard/finances')}
      >
        Este mes
      </button>
      <button
        className={`fn-period-btn fn-period-btn-active${isPrevMonth ? ' fn-period-active' : ''}`}
        onClick={() => router.push(`/dashboard/finances?month=${prevMonthParam}`)}
      >
        Mes anterior
      </button>
      {availableMonths.length > 0 && (
        <select
          className="fn-select fn-select-active"
          value={!isCurrentMonth && !isPrevMonth ? currentMonthParam : ''}
          onChange={e => {
            if (e.target.value) router.push(`/dashboard/finances?month=${e.target.value}`)
          }}
        >
          <option value="">Otro mes…</option>
          {availableMonths.map(m => (
            <option key={m.value} value={m.value}>{m.label}</option>
          ))}
        </select>
      )}
    </div>
  )
}
