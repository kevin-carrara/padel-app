'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AppIcon } from '@/components/icons'
import { BrandMark } from '@/components/ui/BrandMark'
import { BrandWordmark } from '@/components/ui/BrandWordmark'
import { NAV_ITEMS, FOOTER_ACTIONS } from './nav-config'

const css = `
  /* ── DesktopSidebar · Luminous Velocity ── */
  .ds-wrap {
    display: none;
    position: fixed; left: 0; top: 0; z-index: 50;
    width: 256px; height: 100vh;
    background: rgba(18,33,49,0.62);
    backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
    border-right: 1px solid rgba(183,196,255,0.07);
    flex-direction: column; box-sizing: border-box;
  }
  @media (min-width: 768px) { .ds-wrap { display: flex; } }

  /* Brand */
  .ds-head {
    padding: 1.625rem 1.375rem 1.25rem;
    border-bottom: 1px solid rgba(183,196,255,0.06);
    flex-shrink: 0;
  }
  .ds-brand {
    display: flex; align-items: center; gap: .625rem;
    text-decoration: none; border-radius: .5rem;
    padding: .25rem;
  }
  .ds-brand:focus-visible { outline: 2.5px solid #0052ff; outline-offset: 2px; }
  .ds-brand-text { display: flex; flex-direction: column; gap: .1rem; }
  .ds-brand-name {
    font-family: var(--font-montserrat), sans-serif;
    font-size: 1.25rem; font-weight: 700; color: #b7c4ff; letter-spacing: -.025em;
    line-height: 1.1;
  }
  .ds-brand-sub {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .4375rem; font-weight: 700; letter-spacing: .20em;
    text-transform: uppercase; color: rgba(195,197,217,0.32);
  }

  /* Nav */
  .ds-nav {
    flex: 1; display: flex; flex-direction: column;
    padding: 1rem .875rem .75rem; gap: .1875rem; overflow-y: auto;
  }
  .ds-section {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .4375rem; font-weight: 700; letter-spacing: .20em;
    text-transform: uppercase; color: rgba(195,197,217,0.25);
    padding: 0 .625rem .625rem; margin: 0;
  }
  .ds-item {
    display: flex; align-items: center; gap: .875rem;
    padding: .6875rem .875rem; border-radius: .75rem;
    text-decoration: none; position: relative;
    border-left: 3px solid transparent;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .875rem; font-weight: 500;
    color: rgba(195,197,217,0.58);
    transition: background .15s, color .15s, border-color .15s;
  }
  .ds-item:hover { background: rgba(39,54,71,0.45); color: #d4e4fa; }
  .ds-item:focus-visible { outline: 2.5px solid #0052ff; outline-offset: 2px; }
  .ds-item-active {
    background: rgba(0,82,255,0.13) !important;
    border-left-color: #0052ff !important;
    color: #fff !important; font-weight: 600;
    box-shadow: inset 0 0 28px rgba(0,82,255,0.06);
  }
  .ds-item-label { flex: 1; }

  /* Footer */
  .ds-divider { height: 1px; background: rgba(183,196,255,0.06); margin: 0 .875rem .75rem; }
  .ds-footer { padding: 0 .875rem 1.625rem; display: flex; flex-direction: column; gap: .375rem; }

  .ds-new-booking {
    display: flex; align-items: center; gap: .75rem;
    padding: .75rem 1.125rem; border-radius: .875rem;
    background: rgba(0,82,255,0.16); border: 1px solid rgba(0,82,255,0.28);
    text-decoration: none;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .8125rem; font-weight: 700; color: #b7c4ff;
    transition: background .15s, box-shadow .15s;
    box-shadow: 0 0 18px rgba(0,82,255,0.10);
  }
  .ds-new-booking:hover {
    background: rgba(0,82,255,0.26); box-shadow: 0 0 26px rgba(0,82,255,0.22);
  }
  .ds-new-booking:focus-visible { outline: 2.5px solid #0052ff; outline-offset: 2px; }

  .ds-support {
    display: flex; align-items: center; gap: .75rem;
    padding: .625rem .875rem; border-radius: .75rem;
    text-decoration: none;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .8125rem; font-weight: 500; color: rgba(195,197,217,0.36);
    transition: color .15s, background .15s;
  }
  .ds-support:hover { color: rgba(195,197,217,0.65); background: rgba(39,54,71,0.35); }
  .ds-support:focus-visible { outline: 2.5px solid #0052ff; outline-offset: 2px; }

  .ds-signout {
    display: flex; align-items: center; gap: .75rem;
    width: 100%; padding: .625rem .875rem; border-radius: .75rem;
    background: transparent; border: none; cursor: pointer;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .8125rem; font-weight: 500; color: rgba(195,197,217,0.36);
    transition: color .15s, background .15s; text-align: left;
  }
  .ds-signout:hover { color: rgba(255,107,107,0.75); background: rgba(255,107,107,0.06); }
  .ds-signout:focus-visible { outline: 2.5px solid #0052ff; outline-offset: 2px; }
`

export default function DesktopSidebar() {
  const pathname = usePathname()
  const items = NAV_ITEMS.filter(i => i.desktopVisible)

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <aside className="ds-wrap" aria-label="Navegación admin">

        {/* ── Brand ── */}
        <div className="ds-head">
          <Link href="/dashboard" className="ds-brand" aria-label="Ir al panel principal">
            <BrandMark size={42} color="#c8d4ff" />
            <div className="ds-brand-text">
              <BrandWordmark size={20} color="#c8d4ff" />
              <span className="ds-brand-sub">Admin Terminal</span>
            </div>
          </Link>
        </div>

        {/* ── Nav items ── */}
        <nav className="ds-nav" aria-label="Menú principal">
          <p className="ds-section" aria-hidden="true">Menú</p>
          {items.map(item => {
            const isActive = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href)
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`ds-item${isActive ? ' ds-item-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
              >
                <AppIcon
                  name={item.iconName}
                  size={18}
                  variant={isActive ? 'filled' : 'outline'}
                  color={isActive ? '#b7c4ff' : 'rgba(195,197,217,0.50)'}
                />
                <span className="ds-item-label">{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* ── Footer ── */}
        <div className="ds-divider" />
        <div className="ds-footer">
          <Link href={FOOTER_ACTIONS.newBooking.href} className="ds-new-booking">
            <AppIcon name="plus" size={15} color="#b7c4ff" />
            {FOOTER_ACTIONS.newBooking.label}
          </Link>
          <Link href={FOOTER_ACTIONS.support.href} className="ds-support">
            <AppIcon name="support" size={15} color="rgba(195,197,217,0.38)" />
            {FOOTER_ACTIONS.support.label}
          </Link>
          <button
            className="ds-signout"
            type="button"
            aria-label="Cerrar sesión"
            onClick={async () => {
              await fetch('/api/auth/signout', { method: 'POST' })
              window.location.href = '/login'
            }}
          >
            <AppIcon name="signout" size={15} color="rgba(195,197,217,0.36)" />
            Cerrar sesión
          </button>
        </div>

      </aside>
    </>
  )
}
