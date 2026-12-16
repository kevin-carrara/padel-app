import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/db/prisma'
import { OnboardingForm } from './OnboardingForm'
import { TennisBall } from '@phosphor-icons/react/dist/ssr'
import { BrandMark } from '@/components/ui/BrandMark'
import { BrandWordmark } from '@/components/ui/BrandWordmark'

// ── Styles ───────────────────────────────────────────────────────────────────
const obCss = `
  /* ── Onboarding · Luminous Velocity ── */
  .ob-root {
    min-height: 100vh;
    background: #051424;
    display: flex;
    flex-direction: column;
    position: relative;
    overflow-x: hidden;
  }
  .ob-mesh {
    position: fixed;
    inset: 0;
    background:
      radial-gradient(ellipse 60% 50% at 20% 10%, rgba(0,82,255,0.12) 0%, transparent 60%),
      radial-gradient(ellipse 50% 60% at 80% 80%, rgba(0,219,233,0.08) 0%, transparent 60%),
      radial-gradient(ellipse 40% 40% at 60% 35%, rgba(0,52,120,0.10) 0%, transparent 50%);
    pointer-events: none;
    z-index: 0;
  }
  .ob-header {
    position: relative;
    z-index: 10;
    padding: 1.25rem 1.5rem;
    display: flex;
    align-items: center;
    border-bottom: 1px solid rgba(183,196,255,0.06);
  }
  .ob-brand {
    font-family: var(--font-montserrat), sans-serif;
    font-size: 1.25rem;
    font-weight: 700;
    color: #b7c4ff;
    letter-spacing: -0.02em;
    text-decoration: none;
    display: inline-flex; align-items: center; gap: .5rem;
  }
  .ob-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: clamp(1.25rem, 4vw, 2rem) clamp(1rem, 4vw, 1.5rem);
    box-sizing: border-box;
    position: relative;
    z-index: 1;
  }
  .ob-card {
    width: 100%;
    max-width: 400px;
    background: rgba(18,33,49,0.60);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border: 1px solid rgba(183,196,255,0.10);
    border-radius: 1.25rem;
    padding: clamp(1.25rem, 4vw, 1.75rem);
    box-shadow: 0 4px 48px rgba(0,0,0,0.35), 0 0 1px rgba(183,196,255,0.08);
  }
  .ob-icon-wrap {
    width: 48px;
    height: 48px;
    background: linear-gradient(135deg, #0052ff 0%, #00dbe9 100%);
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 1.25rem;
    box-shadow: 0 0 20px rgba(0,82,255,0.35), 0 0 8px rgba(0,219,233,0.20);
  }
  .ob-title {
    font-family: var(--font-montserrat), sans-serif;
    font-size: clamp(1.2rem, 4vw, 1.4rem);
    font-weight: 800;
    color: #d4e4fa;
    margin: 0 0 0.35rem;
    text-align: center;
    letter-spacing: -0.02em;
  }
  .ob-subtitle {
    color: rgba(195,197,217,0.65);
    font-size: 0.8125rem;
    line-height: 1.5;
    text-align: center;
    margin: 0 0 1.5rem;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
  }
`

// ── Page ─────────────────────────────────────────────────────────────────────
export default async function OnboardingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const profile = await prisma.profile.findUnique({
    where: { id: user.id },
    select: { role: true, nickname: true, courtPosition: true, playerLevel: true, fullName: true },
  })

  if (!profile) redirect('/login')
  if (profile.role !== 'player') redirect('/dashboard')

  const isComplete = !!(profile.nickname && profile.courtPosition && profile.playerLevel)
  if (isComplete) redirect('/jugador')

  return (
    <div className="ob-root">
      <style dangerouslySetInnerHTML={{ __html: obCss }} />
      <div className="ob-mesh" aria-hidden="true" />

      <header className="ob-header">
        <Link href="/" className="ob-brand"><BrandMark size={34} color="#c8d4ff" /><BrandWordmark size={17} color="#c8d4ff" /></Link>
      </header>

      <main className="ob-main" id="main-content">
        <div className="ob-card">
          <div className="ob-icon-wrap" aria-hidden="true">
            <TennisBall size={28} color="#fff" weight="duotone" />
          </div>
          <h1 className="ob-title">Completá tu perfil</h1>
          <p className="ob-subtitle">Solo necesitamos un par de datos para empezar</p>
          <OnboardingForm defaultName={profile.fullName ?? ''} />
        </div>
      </main>
    </div>
  )
}
