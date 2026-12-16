import Link from 'next/link'
import Image from 'next/image'
import { prisma } from '@/lib/db/prisma'
import { createClient } from '@/lib/supabase/server'
import { NavScrollEffect } from '@/components/ui/NavScrollEffect'
import { MotionReveal } from '@/components/ui/motion/MotionReveal'
import {
  Bell, User, MagnifyingGlass, CalendarBlank, SealCheck,
  CalendarCheck, ChartLineUp, TennisBall, BellRinging, Globe,
  Check, CaretDown, ShareNetwork, Microphone, At,
} from '@phosphor-icons/react/dist/ssr'
import { BrandMark } from '@/components/ui/BrandMark'
import { BrandWordmark } from '@/components/ui/BrandWordmark'

export const dynamic = 'force-dynamic'

async function getClubCount(): Promise<number> {
  return prisma.club.count({ where: { subscriptionStatus: { in: ['active', 'trial'] } } })
}

const pfCss = `
  /* ── AJ Padel Club · Luminous Velocity ── */
  .pf-root {
    background: #051424;
    color: #d4e4fa;
    min-height: 100vh;
    overflow-x: hidden;
    font-family: var(--font-montserrat), sans-serif;
  }
  .pf-bg-mesh {
    position: fixed; top: 0; left: 0;
    width: 100%; height: 100%;
    z-index: 0; pointer-events: none;
    background:
      radial-gradient(circle at 20% 30%, rgba(0,82,255,0.15) 0%, transparent 50%),
      radial-gradient(circle at 80% 70%, rgba(0,219,233,0.10) 0%, transparent 50%);
  }

  /* ── Glass card ── */
  .pf-glass {
    background: rgba(18,33,49,0.4);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(183,196,255,0.10);
    transition: border-color .3s ease, box-shadow .3s ease, transform .3s ease;
  }
  .pf-glass:hover {
    border-color: rgba(0,219,233,0.40);
    box-shadow: 0 0 20px rgba(0,82,255,0.15);
  }
  .pf-glass-static { background: rgba(18,33,49,0.4); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); border: 1px solid rgba(183,196,255,0.10); }

  /* ── Navigation ── */
  .pf-nav {
    position: fixed; top: 0; width: 100%; z-index: 50;
    display: flex; justify-content: space-between; align-items: center;
    padding: 0 64px; height: 80px;
    background: rgba(5,20,36,0.40);
    backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
    border-bottom: 1px solid rgba(67,70,86,0.15);
    transition: background .3s, box-shadow .3s;
  }
  .pf-nav.pf-scrolled { background: rgba(5,20,36,0.85); box-shadow: 0 4px 32px rgba(0,0,0,0.40); }
  @media (max-width: 767px) { .pf-nav { padding: 0 20px; } }

  .pf-logo { font-family: var(--font-montserrat),sans-serif; font-size: 1.5rem; font-weight: 700; color: #b7c4ff; display: flex; align-items: center; gap: .5rem; text-decoration: none; }
  .pf-nav-links { display: none; gap: 2rem; align-items: center; }
  @media (min-width: 768px) { .pf-nav-links { display: flex; } }
  .pf-nav-links a { font-size: 1rem; font-weight: 400; color: #c3c5d9; text-decoration: none; font-family: var(--font-montserrat),sans-serif; transition: color .15s; }
  .pf-nav-links a:hover { color: #b7c4ff; }
  .pf-nav-links a.pf-active { color: #b7c4ff; font-weight: 700; border-bottom: 2px solid #b7c4ff; padding-bottom: 4px; }
  .pf-icon-btn { padding: .5rem; background: transparent; border: none; cursor: pointer; color: #c3c5d9; border-radius: 9999px; display: inline-flex; align-items: center; justify-content: center; transition: background .2s; min-height: 44px; min-width: 44px; }
  .pf-icon-btn:hover { background: rgba(183,196,255,0.10); color: #b7c4ff; }
  .pf-icon-btn:focus-visible { outline: 2px solid #b7c4ff; outline-offset: 2px; }

  /* ── Hero ── */
  .pf-hero {
    position: relative; min-height: 921px;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    text-align: center; padding: 80px 1.5rem 0; overflow: hidden;
  }
  .pf-hero-bg { position: absolute; inset: 0; z-index: 0; }
  .pf-hero-img { width: 100%; height: 100%; object-fit: cover; opacity: .30; }
  .pf-hero-grad { position: absolute; inset: 0; background: linear-gradient(to bottom, #051424 0%, transparent 40%, transparent 60%, #051424 100%); }
  .pf-hero-content { position: relative; z-index: 10; max-width: 56rem; }

  .pf-h1 { font-family: var(--font-montserrat),sans-serif; font-size: clamp(2.75rem,8vw,4rem); font-weight: 800; line-height: 1.1; letter-spacing: -.02em; color: #b7c4ff; margin: 0 0 1.5rem; }
  .pf-h1 em { font-style: italic; font-weight: 400; color: #00dbe9; }
  .pf-hero-sub { font-family: var(--font-inter),sans-serif; font-size: 1.125rem; line-height: 1.6; color: #c3c5d9; margin: 0 auto 2.5rem; max-width: 36rem; }

  .pf-ctas { display: flex; flex-direction: column; gap: 1rem; justify-content: center; }
  @media (min-width: 640px) { .pf-ctas { flex-direction: row; } }

  .pf-btn-primary {
    display: inline-flex; align-items: center; justify-content: center;
    padding: 1rem 2rem; background: #0052ff; color: #fff;
    font-family: var(--font-montserrat),sans-serif; font-weight: 700; font-size: 1rem;
    border-radius: .5rem; border: none; cursor: pointer; text-decoration: none;
    box-shadow: 0 0 15px rgba(0,82,255,0.4);
    transition: transform .2s, box-shadow .2s;
    min-height: 44px;
  }
  .pf-btn-primary:hover { transform: scale(1.05); box-shadow: 0 0 25px rgba(0,82,255,0.6); }
  .pf-btn-primary:focus-visible { outline: 2px solid #00dbe9; outline-offset: 3px; }

  .pf-btn-outline {
    display: inline-flex; align-items: center; justify-content: center;
    padding: 1rem 2rem; background: transparent; color: #b7c4ff;
    font-family: var(--font-montserrat),sans-serif; font-weight: 700; font-size: 1rem;
    border-radius: .5rem; border: 1px solid #b7c4ff; cursor: pointer; text-decoration: none;
    backdrop-filter: blur(4px); transition: background .2s;
    min-height: 44px;
  }
  .pf-btn-outline:hover { background: rgba(183,196,255,0.10); }
  .pf-btn-outline:focus-visible { outline: 2px solid #00dbe9; outline-offset: 3px; }

  .pf-btn-teal {
    display: inline-flex; align-items: center; justify-content: center;
    padding: 1rem 2.5rem; background: #00dbe9; color: #002022;
    font-family: var(--font-montserrat),sans-serif; font-weight: 700; font-size: 1rem;
    border-radius: 9999px; border: none; cursor: pointer; text-decoration: none;
    transition: box-shadow .2s;
    min-height: 44px;
  }
  .pf-btn-teal:hover { box-shadow: 0 0 20px rgba(0,219,233,0.5); }
  .pf-btn-teal:focus-visible { outline: 2px solid #b7c4ff; outline-offset: 3px; }

  /* ── Stats bento ── */
  .pf-stats { display: grid; grid-template-columns: repeat(2,1fr); gap: 1rem; margin-top: 5rem; width: 100%; max-width: 1280px; padding: 0 64px; box-sizing: border-box; }
  @media (min-width: 768px) { .pf-stats { grid-template-columns: repeat(4,1fr); } }
  @media (max-width: 767px) { .pf-stats { padding: 0 20px; } }

  /* ── Label / H2 ── */
  .pf-label { font-family: var(--font-geist-sans),var(--font-inter),sans-serif; font-size: .75rem; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; color: #00dbe9; margin-bottom: .5rem; }
  .pf-h2 { font-family: var(--font-montserrat),sans-serif; font-size: clamp(1.75rem,4vw,2.5rem); font-weight: 700; line-height: 1.2; letter-spacing: -.01em; color: #b7c4ff; margin: 0 0 1.25rem; }
  .pf-h2 em { font-style: italic; font-weight: 400; }
  .pf-section-sub { font-family: var(--font-inter),sans-serif; font-size: 1rem; line-height: 1.65; color: #c3c5d9; max-width: 30rem; margin: 0 auto; }

  /* ── Section containers ── */
  .pf-section { padding: 6rem 64px; max-width: 1280px; margin: 0 auto; box-sizing: border-box; }
  @media (max-width: 767px) { .pf-section { padding: 4rem 20px; } }
  .pf-section-full { padding: 6rem 0; }
  .pf-container { max-width: 1280px; margin: 0 auto; padding: 0 64px; box-sizing: border-box; }
  @media (max-width: 767px) { .pf-container { padding: 0 20px; } }
  .pf-section-header { text-align: center; margin-bottom: 4rem; }

  /* ── Steps ── */
  .pf-steps { display: grid; grid-template-columns: 1fr; gap: 2rem; }
  @media (min-width: 768px) { .pf-steps { grid-template-columns: repeat(3,1fr); } }
  .pf-step-icon { width: 3rem; height: 3rem; background: rgba(183,196,255,0.20); border-radius: .5rem; display: flex; align-items: center; justify-content: center; margin-bottom: 1.5rem; color: #b7c4ff; transition: background .2s, color .2s; }
  .pf-glass:hover .pf-step-icon { background: #b7c4ff; color: #001452; }
  .pf-step-title { font-family: var(--font-montserrat),sans-serif; font-size: 1.5rem; font-weight: 600; color: #d4e4fa; margin: 0 0 1rem; }
  .pf-step-desc { font-family: var(--font-inter),sans-serif; color: #c3c5d9; line-height: 1.6; margin: 0; }

  /* ── Feature Bento ── */
  .pf-features-wrap { padding: 6rem 0; background: rgba(13,28,45,0.30); position: relative; }
  .pf-bento { display: grid; grid-template-columns: 1fr; grid-auto-rows: auto; gap: 1.5rem; }
  @media (min-width: 768px) {
    .pf-bento { grid-template-columns: repeat(6,1fr); grid-template-rows: repeat(2,1fr); height: 600px; }
    .pf-bento-wide { grid-column: span 3; grid-row: span 1; }
    .pf-bento-sm { grid-column: span 2; grid-row: span 1; }
  }
  .pf-bento-content { display: flex; flex-direction: column; justify-content: flex-end; height: 100%; position: relative; }
  .pf-bento-icon-bg { position: absolute; top: 1rem; right: 1rem; opacity: .10; }
  .pf-bento-title { font-family: var(--font-montserrat),sans-serif; font-size: 1.5rem; font-weight: 600; color: #d4e4fa; margin: 0 0 .5rem; }
  .pf-bento-desc { font-family: var(--font-inter),sans-serif; color: #c3c5d9; font-size: .9rem; line-height: 1.55; margin: 0; }
  .pf-bento-highlight { border-color: rgba(183,196,255,0.40) !important; background: rgba(183,196,255,0.05) !important; }

  /* ── Pricing ── */
  .pf-plans { display: grid; grid-template-columns: 1fr; gap: 2rem; align-items: center; }
  @media (min-width: 768px) { .pf-plans { grid-template-columns: repeat(3,1fr); } }
  .pf-plan { display: flex; flex-direction: column; border-radius: 1.5rem; padding: 2.5rem; }
  .pf-plan-featured {
    border-color: rgba(183,196,255,0.50) !important;
    background: rgba(183,196,255,0.05) !important;
    transform: scale(1.05);
    box-shadow: 0 0 15px rgba(0,82,255,0.40);
    position: relative;
  }
  .pf-plan-badge {
    position: absolute; top: -1rem; left: 50%; transform: translateX(-50%);
    background: #b7c4ff; color: #001452; border-radius: 9999px; padding: .25rem 1rem;
    font-family: var(--font-montserrat),sans-serif; font-size: .625rem; font-weight: 700;
    letter-spacing: .1em; text-transform: uppercase; white-space: nowrap;
  }
  .pf-plan-name { font-family: var(--font-geist-sans),var(--font-inter),sans-serif; font-size: .75rem; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; color: #c3c5d9; margin-bottom: .5rem; }
  .pf-plan-price { display: flex; align-items: baseline; gap: .25rem; margin-bottom: 2rem; }
  .pf-plan-price-num { font-family: var(--font-montserrat),sans-serif; font-size: 2.5rem; font-weight: 700; color: #b7c4ff; line-height: 1; }
  .pf-plan-price-per { font-family: var(--font-geist-sans),var(--font-inter),sans-serif; font-size: .875rem; color: #c3c5d9; }
  .pf-plan-features { list-style: none; padding: 0; margin: 0 0 2.5rem; display: flex; flex-direction: column; gap: 1rem; flex: 1; }
  .pf-plan-features li { display: flex; align-items: center; gap: .75rem; font-family: var(--font-inter),sans-serif; font-size: .875rem; color: #c3c5d9; }
  .pf-plan-btn { width: 100%; padding: 1rem; border-radius: .75rem; font-family: var(--font-montserrat),sans-serif; font-weight: 700; font-size: 1rem; cursor: pointer; text-align: center; text-decoration: none; display: block; transition: all .2s; min-height: 44px; }
  .pf-plan-btn-outline { background: transparent; border: 1px solid rgba(183,196,255,0.30); color: #b7c4ff; }
  .pf-plan-btn-outline:hover { background: rgba(183,196,255,0.10); }
  .pf-plan-btn-solid { background: #b7c4ff; border: none; color: #001452; }
  .pf-plan-btn-solid:hover { filter: brightness(1.1); }
  .pf-plan-btn-muted { background: transparent; border: 1px solid rgba(67,70,86,1); color: #c3c5d9; }
  .pf-plan-btn-muted:hover { background: rgba(39,54,71,0.50); }
  .pf-plan-btn:focus-visible { outline: 2px solid #00dbe9; outline-offset: 2px; }

  /* ── FAQ ── */
  .pf-faq-list { display: flex; flex-direction: column; gap: 1rem; }
  details.pf-faq-item { border-radius: .75rem; padding: 1.5rem; cursor: pointer; }
  details.pf-faq-item[open] { border-color: rgba(0,219,233,0.40) !important; }
  details.pf-faq-item summary { display: flex; justify-content: space-between; align-items: center; font-weight: 700; color: #d4e4fa; list-style: none; font-family: var(--font-montserrat),sans-serif; font-size: 1rem; gap: 1rem; }
  details.pf-faq-item summary::-webkit-details-marker { display: none; }
  details.pf-faq-item[open] summary { color: #b7c4ff; }
  details.pf-faq-item p { margin-top: 1rem; color: #c3c5d9; line-height: 1.65; font-family: var(--font-inter),sans-serif; font-size: .9rem; }
  .pf-faq-caret { transition: transform .3s; flex-shrink: 0; }
  details.pf-faq-item[open] .pf-faq-caret { transform: rotate(180deg); }

  /* ── Final CTA ── */
  .pf-cta-section { padding: 6rem 0; position: relative; overflow: hidden; background: rgba(183,196,255,0.10); }
  .pf-cta-blur { position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%); width: 800px; height: 400px; background: rgba(183,196,255,0.20); filter: blur(120px); border-radius: 9999px; pointer-events: none; }
  .pf-cta-inner { position: relative; z-index: 1; padding: 0 64px; text-align: center; max-width: 1280px; margin: 0 auto; box-sizing: border-box; }
  @media (max-width: 767px) { .pf-cta-inner { padding: 0 20px; } }
  .pf-final-h2 { font-family: var(--font-montserrat),sans-serif; font-size: clamp(1.75rem,4vw,2.5rem); font-weight: 700; line-height: 1.2; color: #b7c4ff; margin: 0 0 2rem; }

  /* ── Footer ── */
  .pf-footer { background: #010f1f; padding: 5rem 64px 0; border-top: 1px solid rgba(67,70,86,0.05); }
  .pf-footer-inner { display: flex; flex-direction: column; gap: 3rem; margin-bottom: 5rem; }
  @media (min-width: 768px) { .pf-footer-inner { flex-direction: row; justify-content: space-between; align-items: flex-start; } }
  .pf-footer-brand { max-width: 20rem; }
  .pf-footer-brand-name { display: flex; align-items: center; gap: .5rem; margin: 0 0 1.5rem; }
  .pf-footer-brand p { font-family: var(--font-inter),sans-serif; color: #c3c5d9; opacity: .80; font-size: 1rem; line-height: 1.5; margin: 0; }
  .pf-footer-links { display: grid; grid-template-columns: repeat(2,1fr); gap: 3rem; }
  @media (min-width: 640px) { .pf-footer-links { grid-template-columns: repeat(3,1fr); } }
  .pf-footer-col h5 { font-family: var(--font-montserrat),sans-serif; font-weight: 700; color: #d4e4fa; margin: 0 0 1rem; }
  .pf-footer-col a { display: block; color: #c3c5d9; text-decoration: none; margin-bottom: 1rem; font-family: var(--font-inter),sans-serif; font-size: .875rem; transition: color .15s; }
  .pf-footer-col a:hover { color: #00dbe9; }
  .pf-footer-social { display: flex; gap: 1rem; }
  .pf-footer-social a { display: inline-flex; align-items: center; justify-content: center; color: #c3c5d9; text-decoration: none; transition: color .15s; min-height: 44px; min-width: 44px; }
  .pf-footer-social a:hover { color: #b7c4ff; }
  .pf-footer-bottom { border-top: 1px solid rgba(67,70,86,0.05); padding: 2rem 0; text-align: center; color: #c3c5d9; opacity: .60; font-size: .875rem; font-family: var(--font-inter),sans-serif; }
  @media (max-width: 767px) {
    .pf-footer { padding: 2.5rem 20px 0; }
    .pf-footer-inner { gap: 2rem; margin-bottom: 2.5rem; }
    .pf-footer-brand p { font-size: .875rem; }
    .pf-footer-links { gap: 2rem; }
    .pf-footer-col h5 { font-size: .9375rem; margin-bottom: .75rem; }
    .pf-footer-col a { font-size: .8125rem; margin-bottom: .75rem; }
    .pf-footer-bottom { padding: 1.25rem 0; font-size: .75rem; }
  }

  /* ── Hero entrance — CSS-only, no FOUC, no JS dependency ── */
  @keyframes pf-enter { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
  .pf-h1       { animation:pf-enter .65s cubic-bezier(.22,1,.36,1) .10s both; }
  .pf-hero-sub { animation:pf-enter .60s cubic-bezier(.22,1,.36,1) .22s both; }
  .pf-ctas     { animation:pf-enter .60s cubic-bezier(.22,1,.36,1) .32s both; }
  .pf-stats > *:nth-child(1) { animation:pf-enter .50s cubic-bezier(.22,1,.36,1) .46s both; }
  .pf-stats > *:nth-child(2) { animation:pf-enter .50s cubic-bezier(.22,1,.36,1) .55s both; }
  .pf-stats > *:nth-child(3) { animation:pf-enter .50s cubic-bezier(.22,1,.36,1) .64s both; }
  .pf-stats > *:nth-child(4) { animation:pf-enter .50s cubic-bezier(.22,1,.36,1) .73s both; }

  /* ── Reduced motion ── */
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      transition-duration: .01ms !important;
      animation-duration: .01ms !important;
      animation-iteration-count: 1 !important;
    }
  }
`

export default async function LandingPage() {
  const clubCount = await getClubCount()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const loginHref = user ? '/auth/home' : '/login'

  return (
    <div className="pf-root">
      <style dangerouslySetInnerHTML={{ __html: pfCss }} />
      <div className="pf-bg-mesh" aria-hidden="true" />

      {/* Skip nav */}
      <a
        href="#pf-main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[999] focus:bg-[#0052ff] focus:text-white focus:px-4 focus:py-2 focus:rounded-lg focus:font-bold"
      >
        Ir al contenido principal
      </a>

      {/* ── NAVBAR ── */}
      <header className="pf-nav" id="pf-header" role="banner">
        <a href="/" className="pf-logo" aria-label="AJ Padel Club — inicio">
          <BrandMark size={38} color="#c8d4ff" />
          <BrandWordmark size={19} color="#c8d4ff" />
        </a>

        <nav className="pf-nav-links" aria-label="Navegación principal">
          <a href="#pf-main" className="pf-active">Clubes</a>
          <a href="#reservas">Reservas</a>
          <a href="#ligas">Ligas</a>
          <a href="#jugadores">Jugadores</a>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button className="pf-icon-btn" aria-label="Notificaciones">
            <Bell size={22} aria-hidden="true" />
          </button>
          <Link href={loginHref} className="pf-icon-btn" aria-label="Mi cuenta">
            <User size={22} aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main id="pf-main">

        {/* ── HERO ── */}
        <section className="pf-hero" aria-labelledby="pf-hero-title">
          <div className="pf-hero-bg" aria-hidden="true">
            <Image
              src="/padel-hero.jpg"
              alt=""
              fill
              priority
              quality={85}
              className="pf-hero-img"
              sizes="100vw"
              style={{ objectFit: 'cover', objectPosition: 'center' }}
            />
            <div className="pf-hero-grad" />
          </div>

          <div className="pf-hero-content">
            <h1 className="pf-h1" id="pf-hero-title">
              Reservá tu cancha <br />
              <em>en segundos.</em>
            </h1>
            <p className="pf-hero-sub">
              Sin llamadas, sin WhatsApp. Elegí el club, la hora y confirmás al instante desde donde estés.
            </p>
            <div className="pf-ctas">
              <a href="/clubes" className="pf-btn-primary">Reservar cancha</a>
              <Link href="/register" className="pf-btn-outline">Registrar mi club</Link>
            </div>
          </div>

          {/* Bento stats */}
          <div className="pf-stats" role="list" aria-label="Estadísticas clave">
            {([
              { value: `${clubCount}+`, label: 'Clubes Adheridos' },
              { value: '30s',           label: 'Tiempo de Reserva' },
              { value: '$0',            label: 'Comisión por Reserva' },
              { value: '24/7',          label: 'Disponibilidad Online' },
            ] as const).map(({ value, label }) => (
              <div
                key={label}
                className="pf-glass"
                style={{ padding: '1.5rem', borderRadius: '.75rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
                role="listitem"
              >
                <span style={{ fontSize: '1.5rem', fontWeight: 700, color: '#00dbe9', fontFamily: 'var(--font-montserrat)' }}>
                  {value}
                </span>
                <span style={{ fontSize: '.75rem', letterSpacing: '.1em', textTransform: 'uppercase', color: '#c3c5d9', marginTop: '.5rem', fontFamily: 'var(--font-geist-sans),var(--font-inter),sans-serif', fontWeight: 600, textAlign: 'center' }}>
                  {label}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* ── CÓMO FUNCIONA ── */}
        <section aria-labelledby="pf-how-title" className="pf-section">
          <MotionReveal className="pf-section-header">
            <p className="pf-label">CÓMO FUNCIONA</p>
            <h2 className="pf-h2" id="pf-how-title">Reservá en <em>3 pasos</em></h2>
          </MotionReveal>

          <div className="pf-steps">
            {([
              {
                Icon: MagnifyingGlass,
                title: '1. Elegí tu club',
                desc: 'Buscá el club que más te guste, ya sea cerca de tu trabajo o tu casa. Todo en un solo lugar.',
              },
              {
                Icon: CalendarBlank,
                title: '2. Selecioná horario',
                desc: 'Visualizá el calendario en tiempo real y elegí el turno que mejor se adapte a tu agenda.',
              },
              {
                Icon: SealCheck,
                title: '3. Confirmás al instante',
                desc: 'Recibí tu confirmación inmediata sin esperas. Tu cancha ya está lista para vos.',
              },
            ] as const).map(({ Icon, title, desc }, i) => (
              <MotionReveal key={title} className="pf-glass" style={{ padding: '2.5rem', borderRadius: '1rem', position: 'relative', overflow: 'hidden' }} delay={i * 0.10}>
                <div className="pf-step-icon" aria-hidden="true">
                  <Icon size={24} weight="regular" />
                </div>
                <h3 className="pf-step-title">{title}</h3>
                <p className="pf-step-desc">{desc}</p>
              </MotionReveal>
            ))}
          </div>

          <MotionReveal style={{ textAlign: 'center', marginTop: '3rem' }} delay={0.12}>
            <a href="/clubes" className="pf-btn-teal">Ver clubes disponibles</a>
          </MotionReveal>
        </section>

        {/* ── PARA ADMINISTRADORES ── */}
        <section aria-labelledby="pf-admin-title" className="pf-features-wrap">
          <div className="pf-container">
            <MotionReveal className="pf-section-header">
              <p className="pf-label">PARA ADMINISTRADORES</p>
              <h2 className="pf-h2" id="pf-admin-title">
                Control total, <em>cero complicaciones</em>
              </h2>
            </MotionReveal>

            <div className="pf-bento">
              {/* Large card — Calendario */}
              <MotionReveal className="pf-glass pf-bento-wide" style={{ padding: '2rem', borderRadius: '1rem' }} delay={0}>
                <div className="pf-bento-content">
                  <div className="pf-bento-icon-bg" aria-hidden="true">
                    <CalendarCheck size={100} color="#b7c4ff" />
                  </div>
                  <h4 className="pf-bento-title">Calendario Inteligente</h4>
                  <p className="pf-bento-desc">Gestión de turnos dinámica con alertas automáticas y bloqueo de canchas.</p>
                </div>
              </MotionReveal>

              {/* Large card — Métricas */}
              <MotionReveal className="pf-glass pf-bento-wide" style={{ padding: '2rem', borderRadius: '1rem' }} delay={0.10}>
                <div className="pf-bento-content">
                  <div className="pf-bento-icon-bg" aria-hidden="true">
                    <ChartLineUp size={100} color="#b7c4ff" />
                  </div>
                  <h4 className="pf-bento-title">Panel de métricas</h4>
                  <p className="pf-bento-desc">Análisis de ocupación y rendimiento financiero en tiempo real.</p>
                </div>
              </MotionReveal>

              {/* Small cards */}
              <MotionReveal className="pf-glass pf-bento-sm" style={{ padding: '2rem', borderRadius: '1rem' }} delay={0.06}>
                <div className="pf-bento-content">
                  <TennisBall size={24} color="#00dbe9" aria-hidden="true" style={{ marginBottom: '1rem' }} />
                  <h4 className="pf-bento-title" style={{ fontSize: '1.25rem' }}>Gestión de canchas</h4>
                </div>
              </MotionReveal>

              <MotionReveal className="pf-glass pf-bento-sm" style={{ padding: '2rem', borderRadius: '1rem' }} delay={0.14}>
                <div className="pf-bento-content">
                  <BellRinging size={24} color="#00dbe9" aria-hidden="true" style={{ marginBottom: '1rem' }} />
                  <h4 className="pf-bento-title" style={{ fontSize: '1.25rem' }}>Reservas 24/7</h4>
                </div>
              </MotionReveal>

              <MotionReveal className="pf-glass pf-bento-sm pf-bento-highlight" style={{ padding: '2rem', borderRadius: '1rem' }} delay={0.22}>
                <div className="pf-bento-content">
                  <Globe size={24} color="#b7c4ff" aria-hidden="true" style={{ marginBottom: '1rem' }} />
                  <h4 className="pf-bento-title" style={{ fontSize: '1.25rem' }}>Página pública</h4>
                </div>
              </MotionReveal>
            </div>
          </div>
        </section>

        {/* ── PRICING ── */}
        <section id="precios" aria-labelledby="pf-pricing-title" className="pf-section">
          <MotionReveal className="pf-section-header">
            <h2 className="pf-h2" id="pf-pricing-title">
              Sin sorpresas.<br /><em>Sin comisiones.</em>
            </h2>
          </MotionReveal>

          <div className="pf-plans">
            {/* Starter */}
            <MotionReveal className="pf-glass pf-plan" aria-label="Plan Starter" delay={0}>
              <p className="pf-plan-name">STARTER</p>
              <div className="pf-plan-price">
                <span className="pf-plan-price-num">$9.900</span>
                <span className="pf-plan-price-per">/mes</span>
              </div>
              <ul className="pf-plan-features" aria-label="Características del plan Starter">
                {['6 canchas', 'Soporte premium', 'Integraciones básicas'].map(f => (
                  <li key={f}>
                    <Check size={14} color="#00dbe9" weight="bold" aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
              <a
                href="https://wa.me/5493510000000?text=Hola!%20Quiero%20info%20sobre%20el%20plan%20Starter"
                target="_blank"
                rel="noopener noreferrer"
                className="pf-plan-btn pf-plan-btn-outline"
              >
                Empezar gratis 30 días
              </a>
            </MotionReveal>

            {/* Pro — destacado: variant="fadeIn" evita conflicto con transform:scale(1.05) del CSS */}
            <MotionReveal variant="fadeIn" delay={0.12}>
              <div className="pf-glass pf-plan pf-plan-featured" aria-label="Plan Pro — recomendado">
                <span className="pf-plan-badge">RECOMENDADO</span>
                <p className="pf-plan-name" style={{ color: '#b7c4ff' }}>PRO</p>
                <div className="pf-plan-price">
                  <span className="pf-plan-price-num">$18.900</span>
                  <span className="pf-plan-price-per">/mes</span>
                </div>
                <ul className="pf-plan-features" aria-label="Características del plan Pro">
                  {['12 canchas', 'Reportes avanzados', 'Pagos integrados', 'Marketing tools'].map(f => (
                    <li key={f}>
                      <Check size={14} color="#00dbe9" weight="bold" aria-hidden="true" />
                      {f}
                    </li>
                  ))}
                </ul>
                <a
                  href="https://wa.me/5493510000000?text=Hola!%20Quiero%20info%20sobre%20el%20plan%20Pro"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pf-plan-btn pf-plan-btn-solid"
                >
                  Empezar gratis 30 días
                </a>
              </div>
            </MotionReveal>

            {/* Club */}
            <MotionReveal className="pf-glass pf-plan" aria-label="Plan Club" delay={0.24}>
              <p className="pf-plan-name">CLUB</p>
              <div className="pf-plan-price">
                <span className="pf-plan-price-num">$29.900</span>
                <span className="pf-plan-price-per">/mes</span>
              </div>
              <ul className="pf-plan-features" aria-label="Características del plan Club">
                {['Canchas ilimitadas', 'Account Manager', 'API Access'].map(f => (
                  <li key={f}>
                    <Check size={14} color="#00dbe9" weight="bold" aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
              <a
                href="https://wa.me/5493510000000?text=Hola!%20Quiero%20info%20sobre%20el%20plan%20Club"
                target="_blank"
                rel="noopener noreferrer"
                className="pf-plan-btn pf-plan-btn-muted"
              >
                Hablar con ventas
              </a>
            </MotionReveal>
          </div>
        </section>

        {/* ── FAQ ── */}
        <section aria-labelledby="pf-faq-title" style={{ padding: '6rem 64px', maxWidth: '48rem', margin: '0 auto', boxSizing: 'border-box' }}>
          <MotionReveal style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h2 className="pf-h2" id="pf-faq-title">FAQ</h2>
          </MotionReveal>

          <div className="pf-faq-list">
            {([
              {
                q: '¿Cómo funciona la digitalización del club?',
                a: 'AJ Padel Club provee una interfaz intuitiva donde podés cargar tus canchas, horarios y tarifas. Tus clientes podrán reservar directamente desde un link personalizado de tu club.',
              },
              {
                q: '¿Tiene costo de mantenimiento?',
                a: 'No, solo pagás la suscripción mensual elegida. No cobramos comisiones por cada turno reservado, lo que te permite maximizar tus ganancias.',
              },
              {
                q: '¿Qué requisitos necesito para empezar?',
                a: 'Solo necesitás una conexión a internet y los datos básicos de tu club. El proceso de configuración inicial lleva menos de 15 minutos.',
              },
            ] as const).map(({ q, a }, i) => (
              <MotionReveal key={q} delay={i * 0.09}>
                <details className="pf-faq-item pf-glass-static" style={{ borderRadius: '.75rem', padding: '1.5rem', border: '1px solid rgba(183,196,255,0.10)' }}>
                  <summary>
                    {q}
                    <span className="pf-faq-caret" aria-hidden="true">
                      <CaretDown size={20} color="#c3c5d9" />
                    </span>
                  </summary>
                  <p>{a}</p>
                </details>
              </MotionReveal>
            ))}
          </div>
        </section>

        {/* ── FINAL CTA ── */}
        <section aria-labelledby="pf-cta-title" className="pf-cta-section">
          <div className="pf-cta-blur" aria-hidden="true" />
          <div className="pf-cta-inner">
            <MotionReveal>
              <h2 className="pf-final-h2" id="pf-cta-title">
                ¿Listo para digitalizar <br /> tu club?
              </h2>
            </MotionReveal>
            <MotionReveal delay={0.14}>
              <div className="pf-ctas" style={{ justifyContent: 'center' }}>
                <a href="/clubes" className="pf-btn-primary" style={{ padding: '1.25rem 3rem', fontSize: '1.125rem' }}>
                  Reservar cancha
                </a>
                <Link href="/register" className="pf-btn-outline" style={{ padding: '1.25rem 3rem', fontSize: '1.125rem' }}>
                  Registrar mi club
                </Link>
              </div>
            </MotionReveal>
          </div>
        </section>

      </main>

      {/* ── FOOTER ── */}
      <footer className="pf-footer" role="contentinfo">
        <div className="pf-footer-inner">
          <div className="pf-footer-brand">
            <div className="pf-footer-brand-name">
              <BrandMark size={22} color="#c8d4ff" />
              <BrandWordmark size={13} color="#c8d4ff" />
            </div>
            <p>La plataforma definitiva para la gestión de clubes y reservas de padel de alto rendimiento.</p>
          </div>

          <div className="pf-footer-links">
            <div className="pf-footer-col">
              <h5>Plataforma</h5>
              <a href="#como-funciona">Funcionalidades</a>
              <a href="#precios">Precios</a>
              <a href="#">Integración</a>
            </div>
            <div className="pf-footer-col">
              <h5>Empresa</h5>
              <a href="#">Privacidad</a>
              <a href="#">Términos</a>
              <a href="#">Soporte</a>
            </div>
            <div className="pf-footer-col">
              <h5>Social</h5>
              <div className="pf-footer-social">
                <a href="#" aria-label="Compartir">
                  <ShareNetwork size={20} aria-hidden="true" />
                </a>
                <a href="#" aria-label="Podcast">
                  <Microphone size={20} aria-hidden="true" />
                </a>
                <a href="#" aria-label="Email">
                  <At size={20} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="pf-footer-bottom">
          <p>© {new Date().getFullYear()} AJ Padel Club. Hecho para el alto rendimiento.</p>
        </div>
      </footer>

      <NavScrollEffect headerId="pf-header" scrolledClass="pf-scrolled" />
    </div>
  )
}
