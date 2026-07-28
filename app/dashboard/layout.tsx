import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/db/prisma'
import { TennisBall } from '@phosphor-icons/react/dist/ssr'
import MobileSidebar from './MobileSidebar'
import DashboardNav from './DashboardNav'

export const dynamic = 'force-dynamic'

const adCss = `
  /* ── Admin Dashboard Shell · Luminous Velocity ── */
  .ad-root {
    background: #051424; color: #d4e4fa; min-height: 100vh;
    font-family: var(--font-montserrat), sans-serif; overflow-x: hidden;
  }
  .ad-bg-mesh {
    position: fixed; top: 0; left: 0; width: 100%; height: 100%;
    z-index: 0; pointer-events: none;
    background:
      radial-gradient(circle at 15% 25%, rgba(0,82,255,0.12) 0%, transparent 50%),
      radial-gradient(circle at 85% 75%, rgba(0,219,233,0.07) 0%, transparent 50%);
  }

  /* ── Sidebar ── */
  .ad-sidebar {
    display: none;
    position: fixed; left: 0; top: 0; z-index: 50;
    width: 256px; height: 100vh;
    background: rgba(18,33,49,0.60);
    backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
    border-right: 1px solid rgba(67,70,86,0.10);
    flex-direction: column;
    box-sizing: border-box;
  }
  @media (min-width: 768px) { .ad-sidebar { display: flex; } }

  .ad-sidebar-head { padding: 1.5rem 1.5rem 0; }
  .ad-brand-link {
    display: flex; align-items: center; gap: .625rem; text-decoration: none;
    font-family: var(--font-montserrat), sans-serif;
    font-size: 1.375rem; font-weight: 700; color: #b7c4ff; letter-spacing: -.02em;
  }
  .ad-brand-sub {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .625rem; font-weight: 600; letter-spacing: .15em;
    text-transform: uppercase; color: #c3c5d9; opacity: .60; margin-top: .25rem;
  }

  /* ── Content area ── */
  .ad-content {
    display: flex; flex-direction: column; flex: 1;
    position: relative; z-index: 1; min-width: 0;
  }
  @media (min-width: 768px) { .ad-content { margin-left: 256px; } }

  .ad-main {
    flex: 1; box-sizing: border-box; width: 100%;
    padding: 5.5rem 1.25rem 6rem;
  }
  @media (min-width: 768px) {
    .ad-main { padding: 3rem 4rem 4rem; }
  }
  .ad-main-inner { max-width: 1280px; margin: 0 auto; }

  /* ── Suspended screen ── */
  .ad-suspended {
    min-height: 100vh; background: #051424;
    display: flex; align-items: center; justify-content: center;
    padding: 1.5rem; font-family: var(--font-montserrat), sans-serif;
  }
  .ad-suspended-card {
    max-width: 460px; width: 100%; text-align: center;
    background: rgba(18,33,49,0.60);
    backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(255,107,107,0.20);
    border-radius: 1.5rem; padding: 3rem 2rem;
  }
`

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const profile = await prisma.profile.findUnique({ where: { id: user.id } })

  if (!profile) {
    await supabase.auth.signOut()
    redirect('/login')
  }

  if (profile.role === 'player') redirect('/jugador')

  const club = profile.clubId
    ? await prisma.club.findUnique({
        where: { id: profile.clubId },
        select: { name: true, subscriptionStatus: true },
      })
    : null

  const displayName = club?.name ?? user.user_metadata?.name ?? user.email ?? ''
  const userName = user.user_metadata?.name ?? user.email ?? ''

  if (club?.subscriptionStatus === 'pending') {
    redirect('/bienvenido')
  }

  if (club?.subscriptionStatus === 'suspended') {
    return (
      <div className="ad-suspended">
        <style dangerouslySetInnerHTML={{ __html: adCss }} />
        <div className="ad-suspended-card">
          <div style={{
            width: '72px', height: '72px', borderRadius: '1rem',
            background: 'rgba(255,107,107,0.10)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 2rem',
          }}>
            <svg width="36" height="36" viewBox="0 0 256 256" fill="none">
              <path d="M128 24a104 104 0 1 0 104 104A104.11 104.11 0 0 0 128 24Zm0 192a88 88 0 1 1 88-88 88.1 88.1 0 0 1-88 88Zm-8-80V80a8 8 0 0 1 16 0v56a8 8 0 0 1-16 0Zm20 36a12 12 0 1 1-12-12 12 12 0 0 1 12 12Z" fill="#ff6b6b"/>
            </svg>
          </div>
          <h1 style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 800, fontSize: '1.5rem', color: '#d4e4fa', marginBottom: '.75rem' }}>
            Cuenta suspendida
          </h1>
          <p style={{ fontSize: '.9rem', color: '#c3c5d9', lineHeight: 1.6, marginBottom: '.5rem' }}>
            El acceso a <strong style={{ color: '#d4e4fa' }}>{displayName}</strong> ha sido suspendido.
          </p>
          <p style={{ fontSize: '.85rem', color: 'rgba(195,197,217,0.60)', lineHeight: 1.6, marginBottom: '2rem' }}>
            Para reactivar tu suscripción o consultar el motivo, contactá con soporte.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '.75rem', alignItems: 'center' }}>
            <a
              href="mailto:soporte@ajpadelclub.com"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '.5rem',
                padding: '.75rem 1.75rem', borderRadius: '9999px',
                background: '#0052ff', color: '#fff', textDecoration: 'none',
                fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
                fontWeight: 700, fontSize: '.875rem', letterSpacing: '.05em',
                boxShadow: '0 0 15px rgba(0,82,255,0.40)',
              }}
            >
              Contactar soporte
            </a>
            <form action="/api/auth/signout" method="post">
              <button type="submit" style={{
                background: 'transparent', border: 'none', cursor: 'pointer',
                fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
                fontWeight: 600, fontSize: '.8rem', color: 'rgba(195,197,217,0.50)',
                textDecoration: 'underline', padding: '.25rem',
              }}>
                Cerrar sesión
              </button>
            </form>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="ad-root">
      <style dangerouslySetInnerHTML={{ __html: adCss }} />
      <div className="ad-bg-mesh" aria-hidden="true" />

      {/* ── DESKTOP SIDEBAR ── */}
      <aside className="ad-sidebar" aria-label="Navegación admin">
        <div className="ad-sidebar-head">
          <Link href="/" className="ad-brand-link">
            <TennisBall size={20} color="#00dbe9" aria-hidden="true" />
            AJ Padel Club
          </Link>
          <p className="ad-brand-sub">Admin Terminal</p>
        </div>
        <DashboardNav />
      </aside>

      {/* ── CONTENT ── */}
      <div className="ad-content">
        <MobileSidebar userName={userName} />
        <main className="ad-main">
          <div className="ad-main-inner">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
