import { NextRequest, NextResponse } from 'next/server'
import { getAvailableSlots } from '@/lib/booking/availability'
import type { TimeSlot } from '@/types'

function shiftDate(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  dt.setUTCDate(dt.getUTCDate() + days)
  return dt.toISOString().slice(0, 10)
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ courtId: string }> }
) {
  try {
    const { courtId } = await params
    const from = new URL(request.url).searchParams.get('from')

    if (!from || !/^\d{4}-\d{2}-\d{2}$/.test(from)) {
      return NextResponse.json({ error: 'from requerido (YYYY-MM-DD)' }, { status: 400 })
    }

    const dates = Array.from({ length: 7 }, (_, i) => shiftDate(from, i))
    const allSlots = await Promise.all(dates.map(d => getAvailableSlots(courtId, d)))

    const weekSlots: Record<string, TimeSlot[]> = {}
    dates.forEach((d, i) => { weekSlots[d] = allSlots[i] })

    const firstMulti = allSlots.find(s => s.length >= 2)
    const slotDuration = firstMulti
      ? (Number(firstMulti[1].start.split(':')[0]) * 60 + Number(firstMulti[1].start.split(':')[1]))
        - (Number(firstMulti[0].start.split(':')[0]) * 60 + Number(firstMulti[0].start.split(':')[1]))
      : 60

    return NextResponse.json({ weekSlots, slotDuration })
  } catch (err) {
    console.error('[week-availability]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
