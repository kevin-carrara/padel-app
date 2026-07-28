import { NextRequest, NextResponse } from 'next/server'
import { getAvailableSlots } from '@/lib/booking/availability'
import { rateLimit, rateLimitExceeded } from '@/lib/rate-limit'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ courtId: string }> }
) {
  const rl = rateLimit(request, 'courts:availability', { limit: 30, windowMs: 60 * 1000 })
  if (!rl.success) return rateLimitExceeded(rl.resetAt)

  const { courtId } = await params
  const { searchParams } = new URL(request.url)
  const date = searchParams.get('date')

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: 'date requerido (YYYY-MM-DD)' }, { status: 400 })
  }

  const slots = await getAvailableSlots(courtId, date)
  return NextResponse.json({ slots })
}
