import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getAvailableSlots } from '@/lib/booking/availability'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ clubSlug: string }> },
) {
  const { clubSlug } = await params
  const { searchParams } = request.nextUrl
  const dateParam = searchParams.get('date')

  const date =
    dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)
      ? dateParam
      : new Intl.DateTimeFormat('en-CA', {
          timeZone: 'America/Argentina/Buenos_Aires',
        }).format(new Date())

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

  const courts = []
  for (const court of club.courts) {
    const raw = await getAvailableSlots(court.id, date)
    courts.push({
      id: court.id,
      name: court.name,
      slots: raw
        .filter(s => s.available)
        .map(s => ({ start: s.start, end: s.end, price: s.price })),
    })
  }

  return NextResponse.json(
    { date, courts },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
