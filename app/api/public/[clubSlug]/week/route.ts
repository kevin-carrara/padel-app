import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getAvailableSlots } from '@/lib/booking/availability'

const DAY_NAMES_ES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
const MONTH_NAMES_ES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']

function courtAbbr(name: string): string {
  const words = name.trim().split(/\s+/)
  const nums = name.replace(/\D/g, '')
  return nums
    ? (words[0][0] + nums).toUpperCase()
    : words.map(w => w[0]).join('').slice(0, 3).toUpperCase()
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ clubSlug: string }> },
) {
  const { clubSlug } = await params
  const { searchParams } = request.nextUrl
  const weekStartParam = searchParams.get('weekStart')

  let weekStart: Date
  if (weekStartParam && /^\d{4}-\d{2}-\d{2}$/.test(weekStartParam)) {
    weekStart = new Date(weekStartParam + 'T12:00:00')
  } else {
    const artDate = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Argentina/Buenos_Aires',
    }).format(new Date())
    weekStart = new Date(artDate + 'T12:00:00')
    const dow = weekStart.getDay()
    weekStart.setDate(weekStart.getDate() + (dow === 0 ? -6 : 1 - dow))
  }

  const club = await prisma.club.findUnique({
    where: { slug: clubSlug },
    select: {
      id: true,
      subscriptionStatus: true,
      courts: {
        where: { isActive: true },
        select: { id: true, name: true },
        orderBy: { name: 'asc' },
      },
    },
  })

  if (
    !club ||
    (club.subscriptionStatus !== 'active' && club.subscriptionStatus !== 'trial')
  ) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const courts = club.courts
  const days = []

  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart)
    d.setDate(d.getDate() + i)
    const dateStr = d.toISOString().slice(0, 10)
    const dow = d.getDay()
    const [, m, dayNum] = dateStr.split('-').map(Number)

    const allSlots: Array<{
      courtId: string
      courtName: string
      courtAbbr: string
      start: string
      end: string
      price: number
    }> = []

    for (const court of courts) {
      const slots = await getAvailableSlots(court.id, dateStr)
      for (const slot of slots) {
        if (slot.available) {
          allSlots.push({
            courtId: court.id,
            courtName: court.name,
            courtAbbr: courtAbbr(court.name),
            start: slot.start,
            end: slot.end,
            price: slot.price,
          })
        }
      }
    }

    allSlots.sort(
      (a, b) => a.start.localeCompare(b.start) || a.courtName.localeCompare(b.courtName),
    )

    days.push({
      date: dateStr,
      dayName: DAY_NAMES_ES[dow],
      dayNum,
      monthName: MONTH_NAMES_ES[m - 1],
      slots: allSlots,
    })
  }

  return NextResponse.json(
    { weekStart: weekStart.toISOString().slice(0, 10), days },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
