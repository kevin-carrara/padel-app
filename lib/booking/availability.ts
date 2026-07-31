import { prisma } from '@/lib/db/prisma'
import { TimeSlot } from '@/types'

type TimeRange = { startTime: Date; endTime: Date }

// All times in Argentina (UTC-3). Append offset so Node.js creates correct UTC timestamps.
const TZ_OFFSET = '-03:00'

export async function getAvailableSlots(courtId: string, date: string): Promise<TimeSlot[]> {
  // Parse date parts to get correct local day of week for Argentina
  const [y, m, d] = date.split('-').map(Number)
  const dayOfWeek = new Date(y, m - 1, d).getDay() // local server day (UTC) matches the date string

  // Sequential queries to avoid exhausting the DB connection pool (connection_limit=1)
  const schedule = await prisma.courtSchedule.findFirst({ where: { courtId, dayOfWeek } })
  if (!schedule) return []
  const court = await prisma.court.findUnique({ where: { id: courtId } })
  if (!court) return []

  const existingBookings = await prisma.booking.findMany({
    where: {
      courtId,
      status: { not: 'cancelled' },
      startTime: {
        gte: new Date(`${date}T00:00:00${TZ_OFFSET}`),
        lt: new Date(`${date}T23:59:59${TZ_OFFSET}`),
      },
    },
    select: { startTime: true, endTime: true },
  })
  const blocks = await prisma.courtBlock.findMany({
    where: {
      courtId,
      startTime: { lt: new Date(`${date}T23:59:59${TZ_OFFSET}`) },
      endTime: { gt: new Date(`${date}T00:00:00${TZ_OFFSET}`) },
    },
    select: { startTime: true, endTime: true },
  })

  const typedBookings = existingBookings as TimeRange[]
  const typedBlocks = blocks as TimeRange[]

  const [openH, openM] = schedule.openTime.split(':').map(Number)
  const [closeH, closeM] = schedule.closeTime.split(':').map(Number)
  const slotMin = schedule.slotDuration

  const openMinutes = openH * 60 + openM
  let closeMinutes = closeH * 60 + closeM
  // Handle midnight-crossing schedules (e.g. open 08:00, close 01:00 next day)
  if (closeMinutes <= openMinutes) closeMinutes += 24 * 60

  // Pre-compute next-day date string for slots that cross midnight
  const [ny, nm, nd] = date.split('-').map(Number)
  const nextDate = new Date(ny, nm - 1, nd + 1).toISOString().slice(0, 10)

  function minToDate(totalMin: number): Date {
    const h = Math.floor(totalMin / 60) % 24
    const m = totalMin % 60
    const t = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
    return new Date(`${totalMin >= 24 * 60 ? nextDate : date}T${t}:00${TZ_OFFSET}`)
  }

  const slots: TimeSlot[] = []
  let cursor = openMinutes

  while (cursor + slotMin <= closeMinutes) {
    const startH = Math.floor(cursor / 60) % 24
    const startM = cursor % 60
    const endCursor = cursor + slotMin
    const endH = Math.floor(endCursor / 60) % 24
    const endM = endCursor % 60

    const startStr = `${String(startH).padStart(2, '0')}:${String(startM).padStart(2, '0')}`
    const endStr = `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`

    const slotStart = minToDate(cursor)
    const slotEnd = minToDate(endCursor)

    const isBooked = typedBookings.some(
      (b: TimeRange) => b.startTime < slotEnd && b.endTime > slotStart
    )
    const isBlocked = typedBlocks.some(
      (b: TimeRange) => b.startTime < slotEnd && b.endTime > slotStart
    )
    const isPast = slotStart < new Date()

    slots.push({
      start: startStr,
      end: endStr,
      available: !isBooked && !isBlocked && !isPast,
      price: Math.round(Number(court.pricePerHour) * slotMin / 60),
    })

    cursor = endCursor
  }

  return slots
}
