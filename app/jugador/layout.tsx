import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/db/prisma'
import {
  PlayerDesktopSidebar,
  PlayerMobileTopbar,
  PlayerMobileFloatingDock,
} from '@/components/navigation/player'

export const dynamic = 'force-dynamic'

const shellCss = `
  /* ── Jugador Shell · Luminous Velocity ── */
  .pj-root {
    background: #051424; color: #d4e4fa; min-height: 100vh;
    font-family: var(--font-montserrat), sans-serif; overflow-x: hidden;
  }
  .pj-bg-mesh {
    position: fixed; top: 0; left: 0; width: 100%; height: 100%;
    z-index: 0; pointer-events: none;
    background:
      radial-gradient(circle at 20% 30%, rgba(0,82,255,0.10) 0%, transparent 50%),
      radial-gradient(circle at 80% 70%, rgba(0,219,233,0.06) 0%, transparent 50%);
  }
  .pj-content {
    display: flex; flex-direction: column;
    position: relative; z-index: 1; min-width: 0;
  }
  @media (min-width: 768px) { .pj-content { margin-left: 256px; } }
  .pj-main {
    flex: 1; box-sizing: border-box; width: 100%;
    padding: 5.5rem 1.25rem 6rem;
  }
  @media (min-width: 768px) { .pj-main { padding: 3rem 4rem 4rem; } }
  .pj-inner { max-width: 1280px; margin: 0 auto; }
`

export default async function JugadorLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const profile = await prisma.profile.findUnique({
    where: { id: user.id },
    select: { fullName: true, nickname: true, avatarUrl: true, role: true },
  })

  if (!profile) redirect('/login')
  if (profile.role !== 'player') redirect('/dashboard')

  const displayName = profile.fullName ?? profile.nickname ?? 'Jugador'
  const initials = displayName
    .split(' ')
    .slice(0, 2)
    .map((w: string) => w[0] ?? '')
    .join('')
    .toUpperCase()

  return (
    <div className="pj-root">
      <style dangerouslySetInnerHTML={{ __html: shellCss }} />
      <div className="pj-bg-mesh" aria-hidden="true" />

      {/* ── DESKTOP SIDEBAR (≥768px) ── */}
      <PlayerDesktopSidebar
        displayName={displayName}
        initials={initials}
        avatarUrl={profile.avatarUrl}
      />

      {/* ── CONTENT ── */}
      <div className="pj-content">
        {/* Mobile topbar (<768px) */}
        <PlayerMobileTopbar
          displayName={displayName}
          initials={initials}
          avatarUrl={profile.avatarUrl}
        />
        <main className="pj-main">
          <div className="pj-inner">
            {children}
          </div>
        </main>
      </div>

      {/* ── MOBILE FLOATING DOCK (<768px) ── */}
      <PlayerMobileFloatingDock />
    </div>
  )
}
