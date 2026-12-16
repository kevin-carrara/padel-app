'use client'

import Link from 'next/link'
import { BrandMark } from '@/components/ui/BrandMark'
import { BrandWordmark } from '@/components/ui/BrandWordmark'

const css = `
  /* ── MobileTopbar · Luminous Velocity ── */
  .mt-bar {
    display: flex; align-items: center; justify-content: space-between;
    padding: .875rem 1.25rem;
    position: fixed; top: 0; left: 0; right: 0; z-index: 40;
    background: rgba(5,20,36,0.88);
    backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
    border-bottom: 1px solid rgba(183,196,255,0.07);
    height: 56px; box-sizing: border-box;
  }
  @media (min-width: 768px) { .mt-bar { display: none; } }

  .mt-brand {
    display: flex; align-items: center; gap: .5rem; text-decoration: none;
    border-radius: .375rem;
  }
  .mt-brand:focus-visible { outline: 2.5px solid #0052ff; outline-offset: 3px; }
  .mt-brand-name {
    font-family: var(--font-montserrat), sans-serif;
    font-weight: 700; font-size: 1.0625rem; color: #b7c4ff; letter-spacing: -.025em;
  }

  .mt-right { display: flex; align-items: center; gap: .5rem; }
  .mt-username {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6875rem; font-weight: 500; color: rgba(195,197,217,0.50);
    max-width: 110px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .mt-signout {
    background: rgba(0,219,233,0.10); border: 1px solid rgba(0,219,233,0.20);
    border-radius: 9999px; padding: .25rem .75rem;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .625rem; font-weight: 700; letter-spacing: .04em;
    color: #00dbe9; cursor: pointer; transition: background .15s;
  }
  .mt-signout:hover { background: rgba(0,219,233,0.20); }
  .mt-signout:focus-visible { outline: 2.5px solid #0052ff; outline-offset: 2px; }
`

export default function MobileTopbar({ userName }: { userName: string }) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <header className="mt-bar" aria-label="Barra superior móvil">
        <Link href="/dashboard" className="mt-brand" aria-label="Ir al panel principal">
          <BrandMark size={26} color="#c8d4ff" />
          <BrandWordmark size={13} color="#c8d4ff" />
        </Link>
        <div className="mt-right">
          <span className="mt-username" aria-label={`Usuario: ${userName}`}>
            {userName}
          </span>
          <button
            className="mt-signout"
            type="button"
            aria-label="Cerrar sesión"
            onClick={async () => {
              await fetch('/api/auth/signout', { method: 'POST' })
              window.location.href = '/login'
            }}
          >
            Salir
          </button>
        </div>
      </header>
    </>
  )
}
