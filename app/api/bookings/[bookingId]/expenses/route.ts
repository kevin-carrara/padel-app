import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { createClient } from '@/lib/supabase/server'

async function getClubId(): Promise<string | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const profile = await prisma.profile.findUnique({
    where: { id: user.id },
    select: { clubId: true },
  })
  return profile?.clubId ?? null
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ bookingId: string }> },
) {
  try {
    const { bookingId } = await params
    const clubId = await getClubId()
    if (!clubId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      select: { clubId: true },
    })
    if (!booking || booking.clubId !== clubId) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    const expenses = await prisma.bookingExpense.findMany({
      where: { bookingId },
      orderBy: { createdAt: 'asc' },
    })

    return NextResponse.json(expenses)
  } catch (err) {
    console.error('[GET expenses]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ bookingId: string }> },
) {
  try {
    const { bookingId } = await params
    const clubId = await getClubId()
    if (!clubId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      select: { clubId: true },
    })
    if (!booking || booking.clubId !== clubId) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    const { concepto, categoria, cantidad, precioUnitario, observaciones } = await req.json()

    const expense = await prisma.bookingExpense.create({
      data: {
        bookingId,
        clubId,
        concepto,
        categoria,
        cantidad: Number(cantidad),
        precioUnitario: Number(precioUnitario),
        observaciones: observaciones || null,
      },
    })

    return NextResponse.json(expense, { status: 201 })
  } catch (err) {
    console.error('[POST expense]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
