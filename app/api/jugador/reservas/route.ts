import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const now = new Date()

  const [upcoming, past] = await Promise.all([
    prisma.booking.findMany({
      where: {
        playerId: user.id,
        status: { not: 'cancelled' },
        startTime: { gte: now },
      },
      include: {
        court: { select: { name: true } },
        club: { select: { name: true, slug: true } },
      },
      orderBy: { startTime: 'asc' },
      take: 20,
    }),
    prisma.booking.findMany({
      where: {
        playerId: user.id,
        OR: [
          { startTime: { lt: now } },
          { status: 'cancelled' },
        ],
      },
      include: {
        court: { select: { name: true } },
        club: { select: { name: true, slug: true } },
      },
      orderBy: { startTime: 'desc' },
      take: 30,
    }),
  ])

  return NextResponse.json({ upcoming, past })
}
