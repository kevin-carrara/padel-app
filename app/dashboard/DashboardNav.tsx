'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  SquaresFour, CalendarDots, Buildings, ChartLineUp,
  Users, SignOut,
} from '@phosphor-icons/react'


const navCss = `
  .dn-nav {
    flex: 1; display: flex; flex-direction: column;
    padding: 1.25rem .75rem; gap: .25rem; overflow-y: auto;
  }
  .dn-nav-item {
    display: flex; align-items: center; gap: .875rem;
    padding: .75rem 1rem; border-radius: 1rem;
    text-decoration: none; transition: background .2s, transform .2s, box-shadow .2s;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .875rem; font-weight: 500;
    color: rgba(195,197,217,0.70);
    position: relative; overflow: hidden;
  }
  .dn-nav-item:hover {
    background: rgba(39,54,71,0.50); color: #d4e4fa; transform: translateX(4px);
  }
  .dn-nav-item-active {
    background: #0052ff !important; color: #fff !important;
    font-weight: 600; transform: none !important;
    box-shadow: 0 0 15px rgba(0,82,255,0.30), 0 4px 12px rgba(0,82,255,0.20);
  }
  .dn-nav-item-active::before {
    content: ''; position: absolute; inset: 0;
    background: linear-gradient(135deg, rgba(255,255,255,0.10) 0%, transparent 60%);
    pointer-events: none;
  }
  .dn-nav-label { flex: 1; }
  .dn-divider { height: 1px; background: rgba(67,70,86,0.10); margin: .5rem .75rem; }
  .dn-footer { padding: .75rem .75rem 1.5rem; }
  .dn-signout {
    display: flex; align-items: center; gap: .875rem;
    width: 100%; padding: .75rem 1rem; border-radius: 1rem;
    background: rgba(0,219,233,0.08); border: 1px solid rgba(0,219,233,0.20);
    color: #00dbe9;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .875rem; font-weight: 600;
    cursor: pointer; transition: background .2s, box-shadow .2s;
  }
  .dn-signout:hover { background: rgba(0,219,233,0.15); box-shadow: 0 0 12px rgba(0,219,233,0.20); }
`

const NAV_ITEMS = [
  { label: 'Panel',            href: '/dashboard',          Icon: SquaresFour,  exact: true  },
  { label: 'Gestión del Club', href: '/dashboard/settings', Icon: Buildings,    exact: false },
  { label: 'Calendario',       href: '/dashboard/calendar', Icon: CalendarDots, exact: false },
  { label: 'Finanzas',         href: '/dashboard/finances', Icon: ChartLineUp,  exact: false },
  { label: 'Reservas',         href: '/dashboard/bookings', Icon: Users,        exact: false },
]

function SignOutButton() {
  return (
    <button
      className="dn-signout"
      onClick={async () => {
        await fetch('/api/auth/signout', { method: 'POST' })
        window.location.href = '/login'
      }}
      type="button"
    >
      <SignOut size={18} aria-hidden="true" />
      <span>Cerrar Sesión</span>
    </button>
  )
}

export default function DashboardNav() {
  const pathname = usePathname()

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: navCss }} />
      <nav className="dn-nav" aria-label="Admin navigation">
        {NAV_ITEMS.map(({ label, href, Icon, exact }) => {
          const isActive = exact ? pathname === href : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={`dn-nav-item${isActive ? ' dn-nav-item-active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={18} weight={isActive ? 'fill' : 'regular'} aria-hidden="true" />
              <span className="dn-nav-label">{label}</span>
            </Link>
          )
        })}
      </nav>
      <div className="dn-divider" />
      <div className="dn-footer">
        <SignOutButton />
      </div>
    </>
  )
}
