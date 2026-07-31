import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/db/prisma'

export type ShellProps =
  | { kind: 'player'; displayName: string; initials: string; avatarUrl: string | null }
  | { kind: 'admin';  userName: string }
  | null

export async function getShellProps(): Promise<ShellProps> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const profile = await prisma.profile.findUnique({
    where: { id: user.id },
    select: { role: true, fullName: true, nickname: true, avatarUrl: true },
  })
  if (!profile) return null

  if (profile.role === 'player') {
    const displayName = profile.fullName ?? profile.nickname ?? 'Jugador'
    const initials = displayName
      .split(' ')
      .slice(0, 2)
      .map((w: string) => w[0] ?? '')
      .join('')
      .toUpperCase()
    return { kind: 'player', displayName, initials, avatarUrl: profile.avatarUrl }
  }

  const userName = user.user_metadata?.name ?? user.email ?? ''
  return { kind: 'admin', userName }
}
