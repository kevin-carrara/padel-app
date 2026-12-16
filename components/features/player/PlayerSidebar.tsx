import Link from 'next/link'
import {
  SquaresFour, Buildings, CalendarBlank, Users, CurrencyDollar, Gear, SignOut,
} from '@phosphor-icons/react/dist/ssr'
import { BrandMark } from '@/components/ui/BrandMark'
import { BrandWordmark } from '@/components/ui/BrandWordmark'

// ── Styles ──────────────────────────────────────────────────────────────────
const psCss = `
  /* ── PlayerSidebar · Luminous Velocity · single source of truth ── */
  .ps-sidebar {
    display: none;
    position: fixed; left: 0; top: 0;
    width: 256px; height: 100vh;
    background: rgba(18,33,49,0.60);
    backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
    border-right: 1px solid rgba(67,70,86,0.10);
    flex-direction: column;
    padding: 1.5rem;
    z-index: 40;
    box-sizing: border-box;
  }
  @media (min-width: 768px) { .ps-sidebar { display: flex; } }

  .ps-brand-row {
    display: flex; align-items: center; gap: .625rem;
  }
  .ps-brand {
    font-family: var(--font-montserrat), sans-serif;
    font-size: 1.5rem; font-weight: 700;
    color: #b7c4ff; letter-spacing: -.02em;
    text-decoration: none; display: block;
  }
  .ps-sublabel {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .625rem; font-weight: 600;
    letter-spacing: .15em; text-transform: uppercase;
    color: #c3c5d9; margin-top: .25rem;
  }

  .ps-nav-list {
    display: flex; flex-direction: column; gap: .5rem;
    flex: 1; margin-top: 2rem;
    list-style: none; padding: 0; margin-left: 0;
  }
  .ps-nav-item {
    display: flex; align-items: center; gap: .75rem;
    padding: .75rem 1rem; border-radius: .5rem;
    text-decoration: none; color: #c3c5d9;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; font-weight: 600;
    letter-spacing: .1em; text-transform: uppercase;
    transition: transform .2s cubic-bezier(.34,1.56,.64,1), color .15s, background .15s;
  }
  .ps-nav-item:hover { color: #b7c4ff; transform: translateX(4px); }
  .ps-nav-item.ps-active {
    background: #0052ff; color: #fff;
    box-shadow: 0 0 15px rgba(0,82,255,0.30);
  }
  .ps-nav-item.ps-active:hover { transform: none; }
  .ps-nav-item.ps-disabled {
    opacity: .38; cursor: default; pointer-events: none;
  }
  .ps-nav-item:focus-visible { outline: 2px solid #00dbe9; outline-offset: 2px; }

  .ps-bottom {
    border-top: 1px solid rgba(67,70,86,0.10);
    padding-top: 1.5rem; margin-top: auto;
  }
  .ps-user-row {
    display: flex; align-items: center; gap: .75rem; margin-bottom: 1.5rem;
  }
  .ps-avatar {
    border-radius: 9999px;
    border: 1px solid rgba(183,196,255,0.20);
    overflow: hidden; flex-shrink: 0;
    background: rgba(18,33,49,1);
    display: flex; align-items: center; justify-content: center;
    font-family: var(--font-montserrat), sans-serif;
    font-weight: 700; color: #b7c4ff;
    width: 2.5rem; height: 2.5rem; font-size: .75rem;
  }
  .ps-user-name {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; font-weight: 700;
    letter-spacing: .1em; text-transform: uppercase;
    color: #d4e4fa; margin: 0;
  }
  .ps-user-badge { font-size: .625rem; color: rgba(183,196,255,0.70); margin-top: .15rem; }

  .ps-signout-btn {
    width: 100%; display: flex; align-items: center; justify-content: center; gap: .5rem;
    padding: .75rem 1rem; border-radius: .5rem;
    border: 1px solid rgba(67,70,86,0.30);
    background: transparent; cursor: pointer; color: #c3c5d9;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; font-weight: 600;
    letter-spacing: .1em; text-transform: uppercase;
    transition: background .2s, color .2s, border-color .2s;
  }
  .ps-signout-btn:hover { background: rgba(255,75,75,0.10); color: #ff6b6b; border-color: rgba(255,75,75,0.30); }
  .ps-signout-btn:focus-visible { outline: 2px solid #00dbe9; outline-offset: 2px; }

  @media (prefers-reduced-motion: reduce) {
    .ps-nav-item, .ps-signout-btn { transition: none !important; }
  }
`

// ── Nav items ────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { label: 'Panel',         href: '/jugador',           Icon: SquaresFour,    disabled: false },
  { label: 'Clubes',        href: '/clubes',             Icon: Buildings,      disabled: false },
  { label: 'Reservas',      href: '/jugador/reservas',   Icon: CalendarBlank,  disabled: false },
  { label: 'Ligas',         href: '#',                   Icon: Users,          disabled: true  },
  { label: 'Finanzas',      href: '#',                   Icon: CurrencyDollar, disabled: true  },
  { label: 'Configuración', href: '/profile',            Icon: Gear,           disabled: false },
] as const

function isActive(href: string, activePath: string): boolean {
  if (href === '#') return false
  if (href === '/jugador') return activePath === '/jugador'
  return activePath === href || activePath.startsWith(href + '/')
}

// ── Props ────────────────────────────────────────────────────────────────────
type Props = {
  activePath: string
  displayName: string
  initials: string
  avatarUrl: string | null
}

// ── Component ────────────────────────────────────────────────────────────────
export function PlayerSidebar({ activePath, displayName, initials, avatarUrl }: Props) {
  const firstName = displayName.split(' ')[0]

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: psCss }} />
      <nav className="ps-sidebar" aria-label="Navegación principal">

        {/* Brand */}
        <div>
          <div className="ps-brand-row">
            <BrandMark size={42} color="#c8d4ff" />
            <Link href="/jugador" className="ps-brand"><BrandWordmark size={20} color="#c8d4ff" /></Link>
          </div>
          <p className="ps-sublabel">Terminal del Jugador</p>
        </div>

        {/* Nav items */}
        <ul className="ps-nav-list" role="list">
          {NAV_ITEMS.map(({ label, href, Icon, disabled }) => {
            const active = isActive(href, activePath)
            const cls = [
              'ps-nav-item',
              active    ? 'ps-active'   : '',
              disabled  ? 'ps-disabled' : '',
            ].filter(Boolean).join(' ')

            return (
              <li key={label}>
                <a
                  href={href}
                  className={cls}
                  aria-current={active ? 'page' : undefined}
                  aria-disabled={disabled || undefined}
                  tabIndex={disabled ? -1 : undefined}
                >
                  <Icon
                    size={20}
                    weight={active ? 'fill' : 'regular'}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </a>
              </li>
            )
          })}
        </ul>

        {/* User block + sign out */}
        <div className="ps-bottom">
          <div className="ps-user-row">
            <div className="ps-avatar">
              {avatarUrl
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={avatarUrl} alt={displayName} referrerPolicy="no-referrer" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <span>{initials}</span>}
            </div>
            <div>
              <p className="ps-user-name">{firstName}</p>
              <p className="ps-user-badge">Elite Member</p>
            </div>
          </div>
          <form action="/api/auth/signout" method="POST">
            <button type="submit" className="ps-signout-btn">
              <SignOut size={16} aria-hidden="true" />
              <span>Cerrar Sesión</span>
            </button>
          </form>
        </div>

      </nav>
    </>
  )
}
