import { prisma } from '@/lib/db/prisma'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import WeeklyCalendar from './WeeklyCalendar'

export const dynamic = 'force-dynamic'

export default async function CalendarPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const profile = await prisma.profile.findUnique({ where: { id: user.id } })
  if (!profile?.clubId) redirect('/dashboard')

  const [courts, club] = await Promise.all([
    prisma.court.findMany({
      where: { clubId: profile.clubId, isActive: true },
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
    prisma.club.findUnique({
      where: { id: profile.clubId },
      select: { slug: true },
    }),
  ])

  // Compute today's date in ART (UTC-3) server-side to avoid hydration mismatch
  const todayStr = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString().slice(0, 10)

  return (
    <div style={{ minHeight: '100%' }}>
      <WeeklyCalendar courts={courts} todayStr={todayStr} clubSlug={club?.slug ?? ''} />
    </div>
  )
}
