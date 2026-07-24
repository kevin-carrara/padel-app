import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { createClient } from '@/lib/supabase/server'
import type { PaymentStatus, PaymentMethod } from '@prisma/client'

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

    const { paymentStatus, paymentMethod, paidAmount } = await req.json()

    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        paymentStatus: paymentStatus as PaymentStatus,
        paymentMethod: paymentMethod as PaymentMethod,
        paidAmount: paidAmount != null ? Number(paidAmount) : undefined,
      },
      select: { paymentStatus: true, paymentMethod: true, paidAmount: true },
    })

    return NextResponse.json(updated)
  } catch (err) {
    console.error('[PATCH payment]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
