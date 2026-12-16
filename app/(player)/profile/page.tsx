import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'

export const metadata = {
  title: 'Mi perfil — AJ Padel Club',
  description: 'Administrá tu perfil, nivel de juego y preferencias de pádel.',
}
import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/db/prisma'
import {
  SquaresFour, Buildings, CalendarBlank, UserCircle,
  Bell,
} from '@phosphor-icons/react/dist/ssr'
import { PlayerSidebar } from '@/components/features/player/PlayerSidebar'
import { BrandMark } from '@/components/ui/BrandMark'
import { BrandWordmark } from '@/components/ui/BrandWordmark'
import { ProfileClient } from './ProfileClient'

export const dynamic = 'force-dynamic'

const ppCss = `
  /* ── Player Profile · Luminous Velocity ── */
  .pp-root {
    background: #051424; color: #d4e4fa; min-height: 100vh;
    font-family: var(--font-montserrat), sans-serif; overflow-x: hidden;
  }
  .pp-bg-mesh {
    position: fixed; top: 0; left: 0; width: 100%; height: 100%;
    z-index: 0; pointer-events: none;
    background:
      radial-gradient(circle at 20% 30%, rgba(0,82,255,0.10) 0%, transparent 50%),
      radial-gradient(circle at 80% 70%, rgba(0,219,233,0.06) 0%, transparent 50%);
  }

  /* ── Mobile Top Nav ── */
  .pp-topnav {
    display: flex; position: fixed; top: 0; width: 100%; z-index: 50; height: 4rem;
    background: rgba(5,20,36,0.40);
    backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
    border-bottom: 1px solid rgba(67,70,86,0.15);
    align-items: center; justify-content: space-between;
    padding: 0 1.25rem; box-sizing: border-box;
  }
  @media (min-width: 768px) { .pp-topnav { display: none; } }

  /* ── Main ── */
  .pp-main {
    min-height: 100vh;
    padding-top: 5.5rem; padding-bottom: 6rem;
    padding-left: 1.25rem; padding-right: 1.25rem;
    position: relative; z-index: 10; box-sizing: border-box;
  }
  @media (min-width: 768px) {
    .pp-main {
      margin-left: 256px; padding-top: 3rem; padding-bottom: 4rem;
      padding-left: 4rem; padding-right: 4rem;
    }
  }
  .pp-inner { max-width: 1280px; margin: 0 auto; }

  /* ── Page title ── */
  .pp-page-title {
    font-family: var(--font-montserrat), sans-serif;
    font-size: clamp(1.75rem,5vw,2.5rem); font-weight: 800;
    line-height: 1.1; letter-spacing: -.02em;
    color: #d4e4fa; margin-bottom: .5rem;
  }
  .pp-page-sub {
    font-family: var(--font-inter), sans-serif;
    font-size: 1rem; color: #c3c5d9; margin-bottom: 2.5rem;
  }

  /* ── Layout grid (2 columns desktop) ── */
  .pp-layout {
    display: grid; grid-template-columns: 1fr;
    gap: 1.5rem; align-items: start;
  }
  @media (min-width: 1024px) {
    .pp-layout { grid-template-columns: 7fr 5fr; }
  }
  .pp-col { display: flex; flex-direction: column; gap: 1.5rem; }

  /* ── Glass card base ── */
  .pp-card {
    background: rgba(18,33,49,0.40);
    backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(183,196,255,0.12);
    border-top-color: rgba(183,196,255,0.22);
    border-radius: 1.25rem; padding: 2rem;
    transition: border-top-color .3s, box-shadow .3s;
  }
  .pp-card:hover { border-top-color: rgba(0,219,233,0.20); }
  .pp-card.pp-card-dimmed { opacity: .70; }
  .pp-card.pp-card-dimmed:hover { opacity: .85; }
  .pp-card.pp-card-danger {
    border-top-color: rgba(255,107,107,0.20) !important;
  }
  .pp-card.pp-card-danger:hover {
    border-top-color: rgba(255,107,107,0.40) !important;
    box-shadow: 0 0 20px rgba(255,107,107,0.08);
  }

  .pp-card-header {
    display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 1.75rem;
  }
  .pp-card-title {
    display: flex; align-items: center; gap: .625rem;
    font-family: var(--font-montserrat), sans-serif;
    font-size: 1.375rem; font-weight: 600; color: #d4e4fa;
  }

  /* ── Profile Hero ── */
  .pp-hero {
    display: flex; flex-direction: column; gap: 1.75rem;
  }
  @media (min-width: 640px) {
    .pp-hero { flex-direction: row; align-items: flex-start; }
  }

  .pp-avatar-xl {
    width: 8.75rem; height: 8.75rem; border-radius: 9999px;
    border: 2px solid rgba(183,196,255,0.30);
    background: rgba(18,33,49,1);
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
    font-family: var(--font-montserrat), sans-serif;
    font-size: 2.5rem; font-weight: 800; color: #b7c4ff;
    overflow: hidden;
    box-shadow: 0 0 30px rgba(183,196,255,0.10);
  }

  .pp-hero-info { flex: 1; min-width: 0; }
  .pp-hero-badges {
    display: flex; flex-wrap: wrap; align-items: center;
    gap: .625rem; margin-bottom: .75rem;
  }
  @media (max-width: 639px) {
    .pp-hero { align-items: center; text-align: center; }
    .pp-hero-badges, .pp-hero-actions { justify-content: center; }
  }
  .pp-hero-name {
    font-family: var(--font-montserrat), sans-serif;
    font-size: clamp(1.5rem,4vw,2rem); font-weight: 700;
    color: #d4e4fa; letter-spacing: -.01em;
    margin-bottom: .75rem; line-height: 1.1;
    word-break: break-word;
  }
  .pp-hero-meta {
    font-family: var(--font-inter), sans-serif;
    font-size: .875rem; color: #c3c5d9;
    margin-bottom: 1.5rem;
  }
  .pp-hero-actions { display: flex; flex-wrap: wrap; gap: .75rem; }

  /* ── Buttons ── */
  .pp-btn-primary {
    display: inline-flex; align-items: center; gap: .5rem;
    background: #0052ff; color: #fff;
    padding: .75rem 1.5rem; border-radius: .5rem;
    border: none; cursor: pointer;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; font-weight: 600; letter-spacing: .1em; text-transform: uppercase;
    box-shadow: 0 0 15px rgba(0,82,255,0.35);
    transition: filter .15s, transform .15s;
    min-height: 44px;
  }
  .pp-btn-primary:hover { filter: brightness(1.12); transform: translateY(-1px); }
  .pp-btn-primary:active { transform: translateY(0); }
  .pp-btn-primary:focus-visible { outline: 2px solid #00dbe9; outline-offset: 2px; }

  .pp-btn-outline {
    display: inline-flex; align-items: center; gap: .5rem;
    background: transparent; color: #b7c4ff;
    padding: .75rem 1.5rem; border-radius: .5rem;
    border: 1px solid rgba(183,196,255,0.40); cursor: pointer;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; font-weight: 600; letter-spacing: .1em; text-transform: uppercase;
    transition: background .2s, border-color .2s;
    min-height: 44px;
  }
  .pp-btn-outline:hover { background: rgba(183,196,255,0.10); border-color: #b7c4ff; }
  .pp-btn-outline:focus-visible { outline: 2px solid #00dbe9; outline-offset: 2px; }

  .pp-btn-ghost {
    display: inline-flex; align-items: center; gap: .5rem;
    background: rgba(67,70,86,0.30); color: #c3c5d9;
    padding: .75rem 1.25rem; border-radius: .5rem;
    border: 1px solid rgba(67,70,86,0.50); cursor: pointer;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; font-weight: 600; letter-spacing: .1em; text-transform: uppercase;
    transition: background .2s;
    min-height: 44px;
  }
  .pp-btn-ghost:hover { background: rgba(67,70,86,0.50); color: #d4e4fa; }
  .pp-btn-ghost:focus-visible { outline: 2px solid #00dbe9; outline-offset: 2px; }

  /* ── Form fields ── */
  .pp-field-grid {
    display: grid; grid-template-columns: 1fr;
    gap: 1.75rem;
  }
  @media (min-width: 640px) {
    .pp-field-grid { grid-template-columns: 1fr 1fr; }
  }

  .pp-field { display: flex; flex-direction: column; gap: .5rem; }
  .pp-label {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6875rem; font-weight: 600; letter-spacing: .12em;
    text-transform: uppercase; color: #c3c5d9;
  }
  .pp-value {
    font-family: var(--font-inter), sans-serif;
    font-size: 1rem; color: #d4e4fa; font-weight: 400;
    padding: .375rem 0;
  }
  .pp-value-readonly {
    color: rgba(212,228,250,0.60);
    font-style: italic;
  }
  .pp-value-empty {
    color: rgba(195,197,217,0.40); font-style: italic;
  }
  .pp-field-note {
    font-family: var(--font-inter), sans-serif;
    font-size: .75rem; color: rgba(195,197,217,0.50);
    font-style: italic; margin-top: .15rem;
  }

  .pp-input {
    background: rgba(18,33,49,0.50);
    border: none; border-bottom: 2px solid rgba(67,70,86,0.50);
    color: #d4e4fa;
    font-family: var(--font-inter), sans-serif;
    font-size: 1rem; padding: .75rem 0; outline: none; width: 100%;
    transition: border-bottom-color .2s;
  }
  .pp-input:focus { border-bottom-color: #00dbe9; }
  .pp-input::placeholder { color: rgba(195,197,217,0.35); }

  /* ── Court position picker (edit mode) ── */
  .pp-court-grid {
    display: grid; grid-template-columns: 1fr 1fr 1fr; gap: .625rem;
  }
  .pp-court-btn {
    display: flex; flex-direction: column; align-items: center; gap: .5rem;
    padding: .75rem .5rem; border-radius: .625rem;
    border: 1px solid rgba(183,196,255,0.12);
    background: rgba(5,20,36,0.40); cursor: pointer;
    transition: border-color .15s, background .15s, box-shadow .15s;
  }
  .pp-court-btn:hover { border-color: rgba(0,219,233,0.30); }
  .pp-court-btn.pp-court-active {
    border: 1.5px solid rgba(0,219,233,0.60);
    background: rgba(0,219,233,0.07);
    box-shadow: 0 0 16px rgba(0,219,233,0.15);
  }
  .pp-court-btn:focus-visible { outline: 2px solid #00dbe9; outline-offset: 2px; }
  .pp-court-label {
    font-family: var(--font-montserrat), sans-serif;
    font-size: .8rem; font-weight: 700; color: #c3c5d9;
  }
  .pp-court-btn.pp-court-active .pp-court-label { color: #00dbe9; }
  .pp-court-sublabel {
    font-family: var(--font-inter), sans-serif;
    font-size: .6rem; line-height: 1.3; text-align: center;
    color: rgba(195,197,217,0.45);
  }
  .pp-court-btn.pp-court-active .pp-court-sublabel { color: rgba(0,219,233,0.65); }

  /* ── Segment control (court position) ── */
  .pp-segment {
    display: flex; gap: .25rem;
    background: rgba(18,33,49,0.60);
    border: 1px solid rgba(67,70,86,0.40);
    border-radius: .625rem; padding: .25rem;
  }
  .pp-seg-btn {
    flex: 1; padding: .625rem .5rem; border-radius: .375rem;
    border: none; cursor: pointer; background: transparent; color: #c3c5d9;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; font-weight: 600; letter-spacing: .06em; text-transform: uppercase;
    transition: background .2s, color .2s, box-shadow .2s;
    min-height: 44px;
  }
  .pp-seg-btn:hover { background: rgba(183,196,255,0.08); color: #b7c4ff; }
  .pp-seg-btn.pp-seg-active {
    background: #0052ff; color: #fff;
    box-shadow: 0 0 12px rgba(0,82,255,0.35);
  }
  .pp-seg-btn:focus-visible { outline: 2px solid #00dbe9; outline-offset: 2px; }

  /* ── Level pills ── */
  .pp-level-grid {
    display: grid; grid-template-columns: repeat(3, 1fr); gap: .625rem;
  }
  .pp-level-pill {
    padding: .75rem .5rem; border-radius: .5rem; text-align: center;
    border: 1px solid rgba(67,70,86,0.50); background: rgba(18,33,49,0.50);
    color: #c3c5d9; cursor: pointer;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; font-weight: 600; letter-spacing: .06em; text-transform: uppercase;
    transition: background .2s, border-color .2s, color .2s, box-shadow .2s;
    min-height: 44px;
  }
  .pp-level-pill:hover { background: rgba(183,196,255,0.10); border-color: rgba(183,196,255,0.30); color: #b7c4ff; }
  .pp-level-pill.pp-level-active {
    background: #0052ff; border-color: transparent; color: #fff;
    box-shadow: 0 0 12px rgba(0,82,255,0.35);
  }
  .pp-level-pill:focus-visible { outline: 2px solid #00dbe9; outline-offset: 2px; }

  /* ── Badges ── */
  .pp-badge-teal {
    display: inline-flex; align-items: center;
    background: rgba(0,113,121,0.60); color: #89f5ff;
    padding: .2rem .75rem; border-radius: 9999px;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .625rem; font-weight: 600; letter-spacing: .1em; text-transform: uppercase;
    border: 1px solid rgba(0,219,233,0.30);
  }
  .pp-badge-outline {
    display: inline-flex; align-items: center;
    background: transparent; color: #c3c5d9;
    padding: .2rem .75rem; border-radius: 9999px;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .625rem; font-weight: 600; letter-spacing: .1em; text-transform: uppercase;
    border: 1px solid rgba(195,197,217,0.30);
  }
  .pp-badge-blue {
    display: inline-flex; align-items: center;
    background: rgba(0,82,255,0.20); color: #b7c4ff;
    padding: .35rem 1rem; border-radius: 9999px;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; font-weight: 600; letter-spacing: .08em;
    border: 1px solid rgba(183,196,255,0.20);
  }

  /* ── Aside cards ── */
  .pp-stat-row {
    display: flex; align-items: center; justify-content: space-between;
    padding-bottom: 1rem; margin-bottom: 1rem;
    border-bottom: 1px solid rgba(67,70,86,0.20);
  }
  .pp-stat-label {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6875rem; font-weight: 600; letter-spacing: .1em;
    text-transform: uppercase; color: #c3c5d9;
  }
  .pp-stat-value {
    font-family: var(--font-montserrat), sans-serif;
    font-size: 1rem; font-weight: 700; color: #d4e4fa;
  }
  .pp-divider {
    border: none; border-top: 1px solid rgba(67,70,86,0.20);
    margin: 1.5rem 0;
  }
  .pp-todo-btn {
    width: 100%;
    display: flex; align-items: center; justify-content: center;
    padding: .75rem 1rem; border-radius: .5rem;
    border: 1px solid rgba(67,70,86,0.40);
    background: rgba(18,33,49,0.40); color: rgba(195,197,217,0.50);
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; font-weight: 600; letter-spacing: .1em; text-transform: uppercase;
    cursor: not-allowed; min-height: 44px;
  }
  .pp-danger-btn {
    width: 100%;
    display: flex; align-items: center; justify-content: center;
    padding: .75rem 1rem; border-radius: .5rem;
    border: 1px solid rgba(255,107,107,0.30);
    background: rgba(255,107,107,0.08); color: rgba(255,107,107,0.70);
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; font-weight: 600; letter-spacing: .1em; text-transform: uppercase;
    cursor: not-allowed; min-height: 44px;
    transition: background .2s, border-color .2s, color .2s;
  }

  /* ── Footer ── */
  .pp-footer {
    background: #010f1f; border-top: 1px solid rgba(67,70,86,0.05);
    padding: 3rem 1.25rem; box-sizing: border-box;
  }
  @media (min-width: 768px) { .pp-footer { margin-left: 256px; padding: 3rem 4rem; } }
  .pp-footer-inner {
    display: flex; flex-direction: column; gap: 2rem;
    align-items: center; max-width: 1280px; margin: 0 auto;
  }
  @media (min-width: 768px) { .pp-footer-inner { flex-direction: row; justify-content: space-between; } }
  .pp-footer-brand { font-family: var(--font-montserrat), sans-serif; font-size: 1.5rem; font-weight: 700; color: #b7c4ff; }
  .pp-footer-copy { font-family: var(--font-inter), sans-serif; font-size: .875rem; color: #c3c5d9; margin-top: .5rem; }
  .pp-footer-links { display: flex; gap: 2rem; }
  .pp-footer-links a {
    font-family: var(--font-inter), sans-serif; font-size: 1rem;
    color: #c3c5d9; text-decoration: none; opacity: .80; transition: color .15s, opacity .15s;
  }
  .pp-footer-links a:hover { color: #00dbe9; opacity: 1; }

  /* ── Save bar (sticky while editing) ── */
  .pp-save-bar {
    position: fixed; left: 0; right: 0; bottom: 4.75rem; z-index: 60;
    padding: 0 1.25rem; box-sizing: border-box;
  }
  @media (min-width: 768px) {
    .pp-save-bar { left: 256px; bottom: 0; padding: 1.25rem 4rem; }
  }
  .pp-save-bar-inner {
    display: flex; align-items: center; justify-content: space-between; gap: 1rem;
    background: rgba(18,33,49,0.85);
    backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
    border: 1px solid rgba(0,219,233,0.20);
    border-radius: 1rem; padding: 1rem 1.25rem;
    box-shadow: 0 8px 32px rgba(0,0,0,0.40);
    max-width: 1280px; margin: 0 auto;
  }
  .pp-save-bar-label {
    font-family: var(--font-inter), sans-serif;
    font-size: .8125rem; color: #c3c5d9;
    display: none;
  }
  @media (min-width: 480px) { .pp-save-bar-label { display: inline; } }
  .pp-save-bar-actions { display: flex; gap: .5rem; flex: 1; }
  @media (min-width: 480px) { .pp-save-bar-actions { flex: none; } }
  .pp-save-bar-actions .pp-btn-primary,
  .pp-save-bar-actions .pp-btn-ghost {
    flex: 1; justify-content: center;
    padding: .5rem 1rem; min-height: 38px; font-size: .6875rem;
  }
  @media (min-width: 480px) {
    .pp-save-bar-actions .pp-btn-primary,
    .pp-save-bar-actions .pp-btn-ghost { flex: none; }
  }

  /* ── Mobile Bottom Nav ── */
  .pp-bottomnav {
    display: flex; position: fixed; bottom: 0; width: 100%; z-index: 50;
    background: rgba(18,33,49,0.80);
    backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
    border-top: 1px solid rgba(67,70,86,0.10);
    justify-content: space-around; padding: .75rem .5rem; box-sizing: border-box;
  }
  @media (min-width: 768px) { .pp-bottomnav { display: none; } }
  .pp-bottomnav a {
    display: flex; flex-direction: column; align-items: center; gap: .25rem;
    color: #c3c5d9; text-decoration: none;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .625rem; font-weight: 600; letter-spacing: .05em; text-transform: uppercase;
    transition: color .15s; min-width: 60px;
  }
  .pp-bottomnav a.pp-bnav-active { color: #b7c4ff; }
  .pp-bottomnav a:hover { color: #b7c4ff; }

  /* ── Reduced motion ── */
  @media (prefers-reduced-motion: reduce) {
    .pp-card, .pp-btn-primary, .pp-btn-outline, .pp-nav-item { transition: none !important; }
  }
`

export default async function PlayerProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const profile = await prisma.profile.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      fullName: true,
      nickname: true,
      phone: true,
      avatarUrl: true,
      role: true,
      courtPosition: true,
      playerLevel: true,
      createdAt: true,
    },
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
    <div className="pp-root">
      <style dangerouslySetInnerHTML={{ __html: ppCss }} />
      <div className="pp-bg-mesh" aria-hidden="true" />

      <PlayerSidebar
        activePath="/profile"
        displayName={displayName}
        initials={initials}
        avatarUrl={profile.avatarUrl}
      />

      {/* ── MOBILE TOP NAV ── */}
      <header className="pp-topnav" role="banner">
        <Link
          href="/"
          style={{
            textDecoration: 'none',
            display: 'inline-flex', alignItems: 'center', gap: '.5rem',
          }}
        >
          <BrandMark size={30} color="#c8d4ff" />
          <BrandWordmark size={14} color="#c8d4ff" />
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            style={{
              background: 'transparent', border: 'none', cursor: 'pointer',
              color: '#b7c4ff', padding: '.25rem',
              display: 'flex', alignItems: 'center',
              minHeight: '44px', minWidth: '44px', justifyContent: 'center',
            }}
            aria-label="Notificaciones"
          >
            <Bell size={22} aria-hidden="true" />
          </button>
          <div className="pp-avatar pp-avatar-sm">
            {profile.avatarUrl ? (
              <Image
                src={profile.avatarUrl}
                alt={displayName}
                referrerPolicy="no-referrer"
                width={32}
                height={32}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>
        </div>
      </header>

      {/* ── MAIN ── */}
      <main className="pp-main">
        <div className="pp-inner">
          <h1 className="pp-page-title">Mi Perfil</h1>
          <p className="pp-page-sub">
            Gestioná tu información personal y preferencias de juego.
          </p>

          <ProfileClient
            profile={{
              fullName: profile.fullName,
              nickname: profile.nickname,
              phone: profile.phone,
              avatarUrl: profile.avatarUrl,
              courtPosition: profile.courtPosition,
              playerLevel: profile.playerLevel,
              createdAt: profile.createdAt.toISOString(),
            }}
            email={user.email}
          />
        </div>
      </main>

      {/* ── FOOTER ── */}
      <footer className="pp-footer" role="contentinfo">
        <div className="pp-footer-inner">
          <div>
            <p className="pp-footer-brand">AJ Padel Club</p>
            <p className="pp-footer-copy">© {new Date().getFullYear()} AJ Padel Club. Hecho para el alto rendimiento.</p>
          </div>
          <nav className="pp-footer-links" aria-label="Footer">
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
            <a href="#">Support</a>
            <a href="#">API</a>
          </nav>
        </div>
      </footer>

      {/* ── MOBILE BOTTOM NAV ── */}
      <nav className="pp-bottomnav" aria-label="Navegación móvil">
        <a href="/jugador">
          <SquaresFour size={22} aria-hidden="true" />
          <span>Inicio</span>
        </a>
        <a href="/jugador/reservas">
          <CalendarBlank size={22} aria-hidden="true" />
          <span>Reservas</span>
        </a>
        <a href="/clubes">
          <Buildings size={22} aria-hidden="true" />
          <span>Clubes</span>
        </a>
        <a href="/profile" className="pp-bnav-active" aria-current="page">
          <UserCircle size={22} weight="fill" aria-hidden="true" />
          <span>Perfil</span>
        </a>
      </nav>
    </div>
  )
}
