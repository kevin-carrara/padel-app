'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AppIcon } from '@/components/icons'
import { BrandMark } from '@/components/ui/BrandMark'
import { BrandWordmark } from '@/components/ui/BrandWordmark'
import { PLAYER_NAV_ITEMS } from './nav-config'

const css = `
  /* ── PlayerDesktopSidebar · Luminous Velocity ── */
  .pds-wrap {
    display: none;
    position: fixed; left: 0; top: 0; z-index: 50;
    width: 256px; height: 100vh;
    background: rgba(18,33,49,0.62);
    backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
    border-right: 1px solid rgba(183,196,255,0.07);
    flex-direction: column; box-sizing: border-box;
  }
  @media (min-width: 768px) { .pds-wrap { display: flex; } }

  /* Brand */
  .pds-head {
    padding: 1.625rem 1.375rem 1.25rem;
    border-bottom: 1px solid rgba(183,196,255,0.06);
    flex-shrink: 0;
  }
  .pds-brand {
    display: flex; align-items: center; gap: .625rem;
    text-decoration: none; border-radius: .5rem; padding: .25rem;
  }
  .pds-brand:focus-visible { outline: 2.5px solid #0052ff; outline-offset: 2px; }
  .pds-brand-text { display: flex; flex-direction: column; gap: .1rem; }
  .pds-brand-name {
    font-family: var(--font-montserrat), sans-serif;
    font-size: 1.25rem; font-weight: 700; color: #b7c4ff; letter-spacing: -.025em;
    line-height: 1.1;
  }
  .pds-brand-sub {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .4375rem; font-weight: 700; letter-spacing: .20em;
    text-transform: uppercase; color: rgba(195,197,217,0.32);
  }

  /* Nav */
  .pds-nav {
    flex: 1; display: flex; flex-direction: column;
    padding: 1rem .875rem .75rem; gap: .1875rem; overflow-y: auto;
  }
  .pds-section {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .4375rem; font-weight: 700; letter-spacing: .20em;
    text-transform: uppercase; color: rgba(195,197,217,0.25);
    padding: 0 .625rem .625rem; margin: 0;
  }
  .pds-item {
    display: flex; align-items: center; gap: .875rem;
    padding: .6875rem .875rem; border-radius: .75rem;
    text-decoration: none; position: relative;
    border-left: 3px solid transparent;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .875rem; font-weight: 500;
    color: rgba(195,197,217,0.58);
    transition: background .15s, color .15s, border-color .15s;
  }
  .pds-item:hover { background: rgba(39,54,71,0.45); color: #d4e4fa; }
  .pds-item:focus-visible { outline: 2.5px solid #0052ff; outline-offset: 2px; }
  .pds-item-active {
    background: rgba(0,82,255,0.13) !important;
    border-left-color: #0052ff !important;
    color: #fff !important; font-weight: 600;
    box-shadow: inset 0 0 28px rgba(0,82,255,0.06);
  }
  .pds-item-disabled {
    opacity: .32; cursor: default; pointer-events: none;
  }
  .pds-item-label { flex: 1; }
  .pds-coming {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .4rem; font-weight: 700; letter-spacing: .10em; text-transform: uppercase;
    color: rgba(195,197,217,0.35); background: rgba(183,196,255,0.08);
    border: 1px solid rgba(183,196,255,0.12);
    padding: .15rem .45rem; border-radius: .25rem;
  }

  /* Footer */
  .pds-divider { height: 1px; background: rgba(183,196,255,0.06); margin: 0 .875rem .75rem; }
  .pds-footer { padding: 0 .875rem 1.25rem; display: flex; flex-direction: column; gap: .5rem; }

  /* User block */
  .pds-user {
    display: flex; align-items: center; gap: .75rem;
    padding: .75rem .875rem; border-radius: .75rem;
    background: rgba(39,54,71,0.30); margin-bottom: .25rem;
  }
  .pds-avatar {
    width: 2.25rem; height: 2.25rem; border-radius: 9999px; flex-shrink: 0;
    background: rgba(0,82,255,0.20); border: 1px solid rgba(183,196,255,0.18);
    display: flex; align-items: center; justify-content: center;
    overflow: hidden;
    font-family: var(--font-montserrat), sans-serif;
    font-size: .6rem; font-weight: 800; color: #b7c4ff;
  }
  .pds-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .pds-user-info { flex: 1; min-width: 0; }
  .pds-user-name {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; font-weight: 700; color: #d4e4fa;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .pds-user-badge {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5rem; font-weight: 600; letter-spacing: .10em;
    text-transform: uppercase; color: rgba(183,196,255,0.50); margin-top: .1rem;
  }

  .pds-signout {
    display: flex; align-items: center; gap: .75rem;
    width: 100%; padding: .625rem .875rem; border-radius: .75rem;
    background: transparent; border: none; cursor: pointer;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .8125rem; font-weight: 500; color: rgba(195,197,217,0.36);
    transition: color .15s, background .15s; text-align: left;
  }
  .pds-signout:hover { color: rgba(255,107,107,0.75); background: rgba(255,107,107,0.06); }
  .pds-signout:focus-visible { outline: 2.5px solid #0052ff; outline-offset: 2px; }
`

type Props = {
  displayName: string
  initials: string
  avatarUrl: string | null
}

export default function PlayerDesktopSidebar({ displayName, initials, avatarUrl }: Props) {
  const pathname = usePathname()
  const items = PLAYER_NAV_ITEMS.filter(i => i.desktopVisible)

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <aside className="pds-wrap" aria-label="Navegación del jugador">

        {/* Brand */}
        <div className="pds-head">
          <Link href="/jugador" className="pds-brand" aria-label="Ir al panel">
            <BrandMark size={42} color="#c8d4ff" />
            <div className="pds-brand-text">
              <BrandWordmark size={20} color="#c8d4ff" />
              <span className="pds-brand-sub">Terminal del Jugador</span>
            </div>
          </Link>
        </div>

        {/* Nav */}
        <nav className="pds-nav" aria-label="Menú principal">
          <p className="pds-section" aria-hidden="true">Menú</p>
          {items.map(item => {
            const isActive = !item.disabled && (
              item.exact ? pathname === item.href : pathname.startsWith(item.href)
            )
            const cls = [
              'pds-item',
              isActive  ? 'pds-item-active'   : '',
              item.disabled ? 'pds-item-disabled' : '',
            ].filter(Boolean).join(' ')

            return (
              <a
                key={item.id}
                href={item.disabled ? undefined : item.href}
                className={cls}
                aria-current={isActive ? 'page' : undefined}
                aria-disabled={item.disabled || undefined}
                tabIndex={item.disabled ? -1 : undefined}
              >
                <AppIcon
                  name={item.iconName}
                  size={18}
                  variant={isActive ? 'filled' : 'outline'}
                  color={isActive ? '#b7c4ff' : 'rgba(195,197,217,0.50)'}
                />
                <span className="pds-item-label">{item.label}</span>
                {item.disabled && <span className="pds-coming">Pronto</span>}
              </a>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="pds-divider" />
        <div className="pds-footer">
          {/* User info */}
          <div className="pds-user">
            <div className="pds-avatar">
              {avatarUrl
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={avatarUrl} alt={displayName} referrerPolicy="no-referrer" />
                : <span>{initials}</span>}
            </div>
            <div className="pds-user-info">
              <p className="pds-user-name">{displayName.split(' ')[0]}</p>
              <p className="pds-user-badge">Elite Member</p>
            </div>
          </div>
          {/* Sign out */}
          <button
            className="pds-signout"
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
