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

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ bookingId: string; expenseId: string }> },
) {
  try {
    const { bookingId, expenseId } = await params
    const clubId = await getClubId()
    if (!clubId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const expense = await prisma.bookingExpense.findUnique({
      where: { id: expenseId },
      select: { clubId: true, bookingId: true },
    })
    if (!expense || expense.clubId !== clubId || expense.bookingId !== bookingId) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    const { concepto, categoria, cantidad, precioUnitario, observaciones } = await req.json()

    const updated = await prisma.bookingExpense.update({
      where: { id: expenseId },
      data: {
        concepto,
        categoria,
        cantidad: Number(cantidad),
        precioUnitario: Number(precioUnitario),
        observaciones: observaciones || null,
      },
    })

    return NextResponse.json(updated)
  } catch (err) {
    console.error('[PATCH expense]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ bookingId: string; expenseId: string }> },
) {
  try {
    const { bookingId, expenseId } = await params
    const clubId = await getClubId()
    if (!clubId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const expense = await prisma.bookingExpense.findUnique({
      where: { id: expenseId },
      select: { clubId: true, bookingId: true },
    })
    if (!expense || expense.clubId !== clubId || expense.bookingId !== bookingId) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    await prisma.bookingExpense.delete({ where: { id: expenseId } })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[DELETE expense]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
