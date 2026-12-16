'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  SquaresFour, CalendarDots, ChartLineUp, Gear,
} from '@phosphor-icons/react'
import { BrandMark } from '@/components/ui/BrandMark'
import { BrandWordmark } from '@/components/ui/BrandWordmark'


const msCss = `
  /* ── MobileSidebar · Luminous Velocity ── */
  .ms-topbar {
    display: flex; align-items: center; justify-content: space-between;
    padding: .875rem 1.25rem;
    position: fixed; top: 0; left: 0; right: 0; z-index: 40;
    background: rgba(5,20,36,0.88);
    backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
    border-bottom: 1px solid rgba(67,70,86,0.10);
    height: 56px; box-sizing: border-box;
  }
  @media (min-width: 768px) { .ms-topbar { display: none; } }

  .ms-brand { display: flex; align-items: center; gap: .5rem; text-decoration: none; }
  .ms-brand-name {
    font-family: var(--font-montserrat), sans-serif;
    font-weight: 700; font-size: 1.125rem; color: #b7c4ff; letter-spacing: -.02em;
  }

  .ms-user-pill {
    display: flex; align-items: center; gap: .5rem;
  }
  .ms-user-name {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6875rem; font-weight: 500; color: rgba(195,197,217,0.60);
    max-width: 100px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .ms-signout-btn {
    background: rgba(0,219,233,0.10); border: 1px solid rgba(0,219,233,0.20);
    border-radius: 9999px; padding: .2rem .7rem;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6875rem; font-weight: 600; color: #00dbe9;
    cursor: pointer; transition: background .2s;
  }
  .ms-signout-btn:hover { background: rgba(0,219,233,0.20); }

  /* ── Bottom nav ── */
  .ms-bottomnav {
    display: flex;
    position: fixed; bottom: 0; left: 0; right: 0; z-index: 40;
    background: rgba(5,20,36,0.92);
    backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
    border-top: 1px solid rgba(67,70,86,0.10);
    padding-bottom: env(safe-area-inset-bottom);
  }
  @media (min-width: 768px) { .ms-bottomnav { display: none; } }

  .ms-nav-link {
    flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
    gap: .25rem; padding: .625rem .25rem;
    text-decoration: none; transition: all .15s;
    border-top: 2px solid transparent;
  }
  .ms-nav-link-active {
    border-top-color: #0052ff;
    background: rgba(0,82,255,0.08);
  }
  .ms-nav-link-label {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-weight: 700; font-size: .5625rem; letter-spacing: .04em;
    line-height: 1; text-transform: uppercase;
  }
`

const BOTTOM_ITEMS = [
  { href: '/dashboard',          label: 'Panel',      Icon: SquaresFour,  exact: true  },
  { href: '/dashboard/calendar', label: 'Reservas',   Icon: CalendarDots, exact: false },
  { href: '/dashboard/finances', label: 'Finanzas',   Icon: ChartLineUp,  exact: false },
  { href: '/dashboard/settings', label: 'Mi Club',    Icon: Gear,         exact: false },
]

export default function MobileSidebar({ userName }: { userName: string }) {
  const pathname = usePathname()

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: msCss }} />

      {/* ── MOBILE TOPBAR ── */}
      <header className="ms-topbar" aria-label="Admin mobile nav">
        <Link href="/" className="ms-brand">
          <BrandMark size={26} color="#c8d4ff" />
          <BrandWordmark size={13} color="#c8d4ff" />
        </Link>

        <div className="ms-user-pill">
          <span className="ms-user-name">{userName}</span>
          <button
            className="ms-signout-btn"
            type="button"
            onClick={async () => {
              await fetch('/api/auth/signout', { method: 'POST' })
              window.location.href = '/login'
            }}
          >
            Salir
          </button>
        </div>
      </header>

      {/* ── BOTTOM NAV ── */}
      <nav className="ms-bottomnav" aria-label="Admin bottom navigation">
        {BOTTOM_ITEMS.map(({ href, label, Icon, exact }) => {
          const isActive = exact ? pathname === href : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={`ms-nav-link${isActive ? ' ms-nav-link-active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon
                size={22}
                weight={isActive ? 'fill' : 'regular'}
                color={isActive ? '#0052ff' : 'rgba(195,197,217,0.45)'}
                aria-hidden="true"
              />
              <span
                className="ms-nav-link-label"
                style={{ color: isActive ? '#0052ff' : 'rgba(195,197,217,0.45)' }}
              >
                {label}
              </span>
            </Link>
          )
        })}
      </nav>
    </>
  )
}
