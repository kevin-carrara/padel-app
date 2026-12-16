'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { TennisBall, Buildings, ArrowRight, ArrowLeft, Lightning } from '@phosphor-icons/react'
import { BrandMark } from '@/components/ui/BrandMark'
import { BrandWordmark } from '@/components/ui/BrandWordmark'

/* ─── Google SVG (colores oficiales) ─── */
function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  )
}

/* ─── CSS ─── */
const loginCss = `
  .lf-root {
    display: flex; min-height: 100vh; width: 100%;
    background: #010f1f; color: #d4e4fa;
    overflow: hidden;
  }

  /* ── LEFT PANEL ── */
  .lf-left {
    display: none; position: relative;
    width: 50%; overflow: hidden;
  }
  @media (min-width: 1024px) { .lf-left { display: flex; align-items: center; justify-content: center; } }

  .lf-left-img { object-fit: cover; object-position: center center; }
  .lf-left-grad-r {
    position: absolute; inset: 0;
    background: linear-gradient(to right, rgba(5,20,36,0.80) 0%, transparent 100%);
  }
  .lf-left-grad-b {
    position: absolute; inset: 0;
    background: linear-gradient(to top, rgba(5,20,36,0.60) 0%, transparent 60%);
  }
  .lf-left-overlay { position: absolute; inset: 0; background: rgba(0,82,255,0.10); mix-blend-mode: overlay; }

  .lf-left-content {
    position: relative; z-index: 10;
    padding: 3rem; max-width: 36rem;
    display: flex; flex-direction: column; gap: 2rem;
    align-self: flex-end; padding-bottom: 4rem;
  }

  .lf-badge {
    display: inline-flex; align-items: center; gap: .5rem;
    background: rgba(18,33,49,0.40); backdrop-filter: blur(12px);
    border: 1px solid rgba(67,70,86,0.20);
    padding: .5rem 1rem; border-radius: 9999px;
    width: fit-content;
  }
  .lf-badge-text {
    font-family: var(--font-geist-sans),var(--font-inter),sans-serif;
    font-size: .75rem; font-weight: 600;
    letter-spacing: .1em; text-transform: uppercase;
    color: #c3c5d9;
  }

  .lf-quote {
    font-family: var(--font-montserrat), sans-serif;
    font-size: clamp(2rem, 4vw, 3.5rem);
    font-weight: 800; line-height: 1.1;
    color: #d4e4fa; margin: 0;
  }
  .lf-shimmer {
    background: linear-gradient(90deg, #d4e4fa, #00dbe9, #d4e4fa);
    background-size: 200% auto;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    animation: lf-shimmer 4s linear infinite;
  }
  @keyframes lf-shimmer { to { background-position: 200% center; } }

  .lf-sub {
    font-family: var(--font-inter), sans-serif;
    font-size: 1.125rem; line-height: 1.6;
    color: #c3c5d9; opacity: .80; margin: 0;
    max-width: 28rem;
  }

  .lf-env-line {
    display: flex; align-items: center; gap: 1rem; margin-top: .5rem;
  }
  .lf-env-bar { height: 1px; width: 6rem; background: linear-gradient(to right, #b7c4ff, transparent); }
  .lf-env-text {
    font-family: var(--font-geist-sans),var(--font-inter),sans-serif;
    font-size: .75rem; font-weight: 600;
    letter-spacing: .1em; color: #b7c4ff;
    text-transform: uppercase;
  }

  /* ── RIGHT PANEL ── */
  .lf-right {
    width: 100%; display: flex; align-items: center; justify-content: center;
    padding: 5rem 1.25rem; background: #010f1f; position: relative;
  }
  @media (min-width: 1024px) { .lf-right { width: 50%; padding: 5rem 4rem; } }

  .lf-back {
    position: absolute; top: 2rem; right: 2rem;
    display: flex; align-items: center; gap: .5rem;
    font-family: var(--font-geist-sans),var(--font-inter),sans-serif;
    font-size: .75rem; font-weight: 600; letter-spacing: .1em; text-transform: uppercase;
    color: #c3c5d9; text-decoration: none;
    transition: color .2s;
    min-height: 44px;
  }
  .lf-back:hover { color: #b7c4ff; }
  .lf-back:focus-visible { outline: 2px solid #00dbe9; outline-offset: 3px; border-radius: .25rem; }
  .lf-back-icon { transition: transform .2s; }
  .lf-back:hover .lf-back-icon { transform: translateX(-3px); }

  .lf-form-wrap { width: 100%; max-width: 28rem; display: flex; flex-direction: column; gap: 2.5rem; }

  /* Brand */
  .lf-brand { display: flex; flex-direction: column; gap: .5rem; }
  .lf-brand-name {
    font-family: var(--font-montserrat),sans-serif;
    font-size: 1.5rem; font-weight: 700;
    color: #b7c4ff; letter-spacing: -.02em;
    text-decoration: none;
    display: inline-flex; align-items: center; gap: .5rem;
  }
  .lf-brand-bar { height: 4px; width: 3rem; background: #00dbe9; border-radius: 9999px; }

  /* Heading */
  .lf-heading { display: flex; flex-direction: column; gap: .5rem; }
  .lf-h3 {
    font-family: var(--font-montserrat),sans-serif;
    font-size: clamp(1.75rem,4vw,2.5rem); font-weight: 700; line-height: 1.2;
    color: #d4e4fa; margin: 0;
  }
  .lf-sub-h {
    font-family: var(--font-inter),sans-serif;
    font-size: 1rem; color: #c3c5d9; margin: 0;
  }

  /* Form */
  .lf-form { display: flex; flex-direction: column; gap: 1.5rem; }
  .lf-field { display: flex; flex-direction: column; gap: .5rem; }
  .lf-field-row { display: flex; justify-content: space-between; align-items: center; }

  .lf-label {
    font-family: var(--font-geist-sans),var(--font-inter),sans-serif;
    font-size: .75rem; font-weight: 600; letter-spacing: .1em; text-transform: uppercase;
    color: #c3c5d9; transition: color .2s;
  }
  .lf-label.focused { color: #00dbe9; }

  .lf-forgot {
    font-family: var(--font-geist-sans),var(--font-inter),sans-serif;
    font-size: .6875rem; font-weight: 600; letter-spacing: .06em;
    color: rgba(0,219,233,0.80); text-decoration: none;
    transition: color .2s;
  }
  .lf-forgot:hover { color: #00dbe9; }
  .lf-forgot:focus-visible { outline: 2px solid #00dbe9; outline-offset: 2px; border-radius: .25rem; }

  .lf-input {
    width: 100%; height: 3.5rem; padding: 0 1.25rem;
    border-radius: .75rem;
    background: rgba(5,20,36,0.60);
    border: 1px solid rgba(195,197,217,0.10);
    color: #d4e4fa;
    font-family: var(--font-inter),sans-serif; font-size: 1rem;
    transition: border .3s, box-shadow .3s;
    outline: none;
    box-sizing: border-box;
  }
  .lf-input::placeholder { color: rgba(67,70,86,0.80); }
  .lf-input:focus {
    border-color: transparent;
    border-bottom: 2px solid #00dbe9;
    box-shadow: 0 4px 12px -2px rgba(0,219,233,0.15);
  }
  .lf-input:focus-visible { border-bottom: 2px solid #00dbe9; }
  .lf-input:-webkit-autofill {
    -webkit-box-shadow: 0 0 0px 1000px rgba(5,20,36,0.95) inset;
    -webkit-text-fill-color: #d4e4fa;
  }

  /* Primary button */
  .lf-btn-primary {
    width: 100%; height: 3.5rem;
    background: #0052ff; color: #ffffff;
    font-family: var(--font-geist-sans),var(--font-inter),sans-serif;
    font-size: .75rem; font-weight: 600; letter-spacing: .1em; text-transform: uppercase;
    border: none; border-radius: .75rem; cursor: pointer;
    box-shadow: 0 0 20px rgba(0,82,255,0.40);
    display: flex; align-items: center; justify-content: center; gap: .5rem;
    transition: opacity .2s, transform .1s, box-shadow .2s;
    min-height: 44px;
  }
  .lf-btn-primary:hover:not(:disabled) { opacity: .90; box-shadow: 0 0 30px rgba(0,82,255,0.60); }
  .lf-btn-primary:active:not(:disabled) { transform: scale(.98); }
  .lf-btn-primary:disabled { opacity: .55; cursor: not-allowed; }
  .lf-btn-primary:focus-visible { outline: 2px solid #00dbe9; outline-offset: 3px; }
  .lf-arrow { transition: transform .2s; }
  .lf-btn-primary:hover .lf-arrow { transform: translateX(4px); }

  /* Divider */
  .lf-divider { display: flex; align-items: center; gap: 1rem; color: rgba(195,197,217,0.30); }
  .lf-divider-line { flex: 1; height: 1px; background: currentColor; }
  .lf-divider-text {
    font-family: var(--font-geist-sans),var(--font-inter),sans-serif;
    font-size: .625rem; font-weight: 600; letter-spacing: .1em;
  }

  /* OAuth button */
  .lf-btn-oauth {
    width: 100%; height: 3.5rem;
    background: rgba(18,33,49,0.60); backdrop-filter: blur(8px);
    border: 1px solid rgba(67,70,86,0.15);
    color: #d4e4fa; border-radius: .75rem; cursor: pointer;
    display: flex; align-items: center; justify-content: center; gap: .75rem;
    font-family: var(--font-geist-sans),var(--font-inter),sans-serif;
    font-size: .75rem; font-weight: 600; letter-spacing: .06em;
    transition: background .2s, border-color .2s;
    min-height: 44px;
  }
  .lf-btn-oauth:hover:not(:disabled) { background: rgba(39,54,71,0.50); border-color: rgba(183,196,255,0.20); }
  .lf-btn-oauth:disabled { opacity: .55; cursor: not-allowed; }
  .lf-btn-oauth:focus-visible { outline: 2px solid #00dbe9; outline-offset: 3px; }

  /* Role selection */
  .lf-roles { display: flex; gap: .75rem; }
  .lf-role-btn {
    flex: 1; display: flex; flex-direction: column; align-items: center; gap: .5rem;
    padding: 1.25rem .75rem; border-radius: .75rem;
    background: rgba(18,33,49,0.60); backdrop-filter: blur(8px);
    border: 1px solid rgba(67,70,86,0.15);
    cursor: pointer; transition: border-color .2s, background .2s;
    min-height: 44px;
  }
  .lf-role-btn:hover:not(:disabled) { border-color: rgba(0,219,233,0.40); background: rgba(0,219,233,0.05); }
  .lf-role-btn:disabled { opacity: .55; cursor: not-allowed; }
  .lf-role-btn:focus-visible { outline: 2px solid #00dbe9; outline-offset: 3px; }
  .lf-role-title { font-family: var(--font-montserrat),sans-serif; font-size: .875rem; font-weight: 700; color: #d4e4fa; }
  .lf-role-desc { font-family: var(--font-inter),sans-serif; font-size: .7rem; color: #c3c5d9; text-align: center; line-height: 1.3; }

  .lf-roles-label {
    font-family: var(--font-geist-sans),var(--font-inter),sans-serif;
    font-size: .75rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase;
    color: rgba(195,197,217,0.45); text-align: center; margin-bottom: .75rem;
  }

  .lf-back-step {
    display: block; margin: .75rem auto 0; background: none; border: none;
    color: rgba(195,197,217,0.45); font-size: .8rem; cursor: pointer;
    font-family: var(--font-inter),sans-serif;
    transition: color .2s;
  }
  .lf-back-step:hover { color: #c3c5d9; }

  /* Footer link */
  .lf-register {
    font-family: var(--font-inter),sans-serif; font-size: .875rem;
    color: #c3c5d9; text-align: center;
  }
  .lf-register a {
    color: #b7c4ff; font-weight: 700; text-decoration: none;
    text-underline-offset: 4px; transition: all .2s;
  }
  .lf-register a:hover { text-decoration: underline; text-decoration-color: #00dbe9; }
  .lf-register a:focus-visible { outline: 2px solid #00dbe9; outline-offset: 2px; border-radius: .25rem; }

  /* Decorative AJ */
  .lf-deco {
    position: absolute; bottom: 0; right: 0; padding: 2rem;
    font-family: var(--font-montserrat),sans-serif;
    font-size: 7.5rem; font-weight: 800;
    color: #d4e4fa; opacity: .06; pointer-events: none; line-height: 1;
    user-select: none;
  }

  /* Reduced motion */
  @media (prefers-reduced-motion: reduce) {
    .lf-shimmer { animation: none; -webkit-text-fill-color: #00dbe9; }
    *, *::before, *::after { transition-duration: .01ms !important; }
  }
`

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail]               = useState('')
  const [password, setPassword]         = useState('')
  const [loading, setLoading]           = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [step, setStep]                 = useState<'login' | 'select-role'>('login')
  const [emailFocused, setEmailFocused] = useState(false)
  const [passFocused, setPassFocused]   = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) {
      toast.error('Credenciales incorrectas.')
    } else {
      router.push('/auth/home')
      router.refresh()
    }
  }

  async function handleGoogle(role: 'player' | 'club_admin') {
    setGoogleLoading(true)
    document.cookie = `intended_role=${role}; path=/; max-age=300; SameSite=Lax`
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
    if (error) {
      toast.error('No se pudo iniciar con Google.')
      setGoogleLoading(false)
    }
  }

  return (
    <main className="lf-root">
      <style dangerouslySetInnerHTML={{ __html: loginCss }} />

      {/* ── LEFT: visual narrative ── */}
      <section className="lf-left" aria-hidden="true">
        <Image
          src="/login-hero.jpg"
          alt=""
          fill
          priority
          quality={100}
          className="lf-left-img"
          sizes="50vw"
        />
        <div className="lf-left-grad-r" />
        <div className="lf-left-grad-b" />
        <div className="lf-left-overlay" />

        <div className="lf-left-content">
          <div className="lf-badge">
            <Lightning size={14} weight="fill" color="#00dbe9" />
            <span className="lf-badge-text">Performance Protocol</span>
          </div>

          <h1 className="lf-quote">
            &ldquo;Eleva tu juego.<br />
            <span className="lf-shimmer">Vive la experiencia del</span><br />
            Padel.&rdquo;
          </h1>

          <div className="lf-env-line">
            <div className="lf-env-bar" />
            <span className="lf-env-text">AJ Padel Club · Entorno Digital</span>
          </div>
        </div>
      </section>

      {/* ── RIGHT: form ── */}
      <section className="lf-right" aria-label="Iniciar sesión">
        <Link href="/" className="lf-back">
          <span className="lf-back-icon"><ArrowLeft size={14} aria-hidden="true" /></span>
          Volver
        </Link>

        <div className="lf-form-wrap">
          {/* Brand anchor */}
          <div className="lf-brand">
            <Link href="/" className="lf-brand-name"><BrandMark size={44} color="#c8d4ff" /><BrandWordmark size={22} color="#c8d4ff" /></Link>
            <div className="lf-brand-bar" />
          </div>

          {/* Heading */}
          <div className="lf-heading">
            <h2 className="lf-h3">Bienvenido de nuevo</h2>
            <p className="lf-sub-h">Accede a tu cuenta para gestionar tus reservas.</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="lf-form" noValidate>
            <div className="lf-field">
              <label
                htmlFor="lf-email"
                className={`lf-label${emailFocused ? ' focused' : ''}`}
              >
                Correo electrónico
              </label>
              <input
                id="lf-email"
                type="email"
                className="lf-input"
                placeholder="ejemplo@correo.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onFocus={() => setEmailFocused(true)}
                onBlur={() => setEmailFocused(false)}
                required
                autoComplete="email"
                autoFocus
              />
            </div>

            <div className="lf-field">
              <div className="lf-field-row">
                <label
                  htmlFor="lf-password"
                  className={`lf-label${passFocused ? ' focused' : ''}`}
                >
                  Contraseña
                </label>
                <a href="#" className="lf-forgot">¿Olvidaste tu contraseña?</a>
              </div>
              <input
                id="lf-password"
                type="password"
                className="lf-input"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                onFocus={() => setPassFocused(true)}
                onBlur={() => setPassFocused(false)}
                required
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="lf-btn-primary"
              aria-busy={loading}
            >
              {loading ? 'Ingresando…' : 'Ingresar'}
              {!loading && <ArrowRight size={16} className="lf-arrow" aria-hidden="true" />}
            </button>
          </form>

          {/* Divider */}
          <div className="lf-divider" aria-hidden="true">
            <div className="lf-divider-line" />
            <span className="lf-divider-text">o</span>
            <div className="lf-divider-line" />
          </div>

          {/* Google OAuth — two-step role selection */}
          {step === 'login' ? (
            <button
              type="button"
              className="lf-btn-oauth"
              onClick={() => setStep('select-role')}
              disabled={googleLoading}
            >
              <GoogleIcon />
              Continuar con Google
            </button>
          ) : (
            <div>
              <p className="lf-roles-label">¿Quién sos?</p>
              <div className="lf-roles">
                <button
                  type="button"
                  className="lf-role-btn"
                  onClick={() => handleGoogle('player')}
                  disabled={googleLoading}
                >
                  <TennisBall size={32} color="#00dbe9" weight="duotone" aria-hidden="true" />
                  <span className="lf-role-title">Jugador</span>
                  <span className="lf-role-desc">Reservá canchas y jugá partidos</span>
                </button>
                <button
                  type="button"
                  className="lf-role-btn"
                  onClick={() => handleGoogle('club_admin')}
                  disabled={googleLoading}
                >
                  <Buildings size={32} color="#b7c4ff" weight="duotone" aria-hidden="true" />
                  <span className="lf-role-title">Admin de club</span>
                  <span className="lf-role-desc">Gestioná tu club y canchas</span>
                </button>
              </div>
              <button
                type="button"
                className="lf-back-step"
                onClick={() => setStep('login')}
              >
                ← Volver
              </button>
            </div>
          )}

          {/* Register */}
          <p className="lf-register">
            ¿No tenés cuenta?{' '}
            <Link href="/register">Registrate</Link>
          </p>
        </div>

        {/* Decorative */}
        <div className="lf-deco" aria-hidden="true">AJ</div>
      </section>
    </main>
  )
}
