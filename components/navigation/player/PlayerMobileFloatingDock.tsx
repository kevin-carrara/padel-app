'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AppIcon } from '@/components/icons'
import { PLAYER_NAV_ITEMS } from './nav-config'

const css = `
  /* ── PlayerMobileFloatingDock · Luminous Velocity ── */
  .pmfd-outer {
    display: flex; justify-content: center;
    position: fixed;
    bottom: 0; left: 0; right: 0;
    z-index: 50;
    padding-bottom: calc(.875rem + env(safe-area-inset-bottom));
    padding-top: .875rem;
    pointer-events: none;
  }
  @media (min-width: 768px) { .pmfd-outer { display: none; } }

  .pmfd-dock {
    display: flex; align-items: center;
    background: rgba(8,20,38,0.84);
    backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);
    border: 1px solid rgba(183,196,255,0.12);
    border-radius: 9999px;
    padding: .375rem .5rem;
    gap: .25rem;
    pointer-events: auto;
    box-shadow:
      0 8px 32px rgba(0,0,0,0.45),
      0 0 0 1px rgba(183,196,255,0.05),
      0 0 40px rgba(0,82,255,0.10);
  }

  .pmfd-item {
    display: flex; flex-direction: column; align-items: center;
    gap: .25rem;
    padding: .5625rem .9375rem;
    border-radius: 9999px;
    text-decoration: none;
    transition: background .18s;
    position: relative;
    min-width: 52px;
  }
  .pmfd-item:focus-visible {
    outline: 2px solid #0052ff; outline-offset: 2px; border-radius: 9999px;
  }
  .pmfd-item-active {
    background: rgba(0,82,255,0.22);
    box-shadow: 0 0 20px rgba(0,82,255,0.20);
  }
  .pmfd-label {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .4375rem; font-weight: 700;
    letter-spacing: .08em; text-transform: uppercase; line-height: 1;
  }
  .pmfd-dot {
    width: 4px; height: 4px; border-radius: 9999px; background: #0052ff;
    position: absolute; bottom: .3125rem;
    left: 50%; transform: translateX(-50%);
    box-shadow: 0 0 8px rgba(0,82,255,0.85);
  }
`

export default function PlayerMobileFloatingDock() {
  const pathname = usePathname()
  const items = PLAYER_NAV_ITEMS.filter(i => i.mobileVisible && !i.disabled)

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="pmfd-outer">
        <nav className="pmfd-dock" aria-label="Navegación móvil">
          {items.map(item => {
            const isActive = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href)
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`pmfd-item${isActive ? ' pmfd-item-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.label}
              >
                <AppIcon
                  name={item.iconName}
                  size={22}
                  variant={isActive ? 'filled' : 'outline'}
                  color={isActive ? '#b7c4ff' : 'rgba(195,197,217,0.42)'}
                />
                <span
                  className="pmfd-label"
                  style={{ color: isActive ? '#b7c4ff' : 'rgba(195,197,217,0.32)' }}
                >
                  {item.label}
                </span>
                {isActive && <span className="pmfd-dot" aria-hidden="true" />}
              </Link>
            )
          })}
        </nav>
      </div>
    </>
  )
}
