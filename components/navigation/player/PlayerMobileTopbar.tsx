'use client'

import Link from 'next/link'
import { BrandMark } from '@/components/ui/BrandMark'
import { BrandWordmark } from '@/components/ui/BrandWordmark'

const css = `
  /* ── PlayerMobileTopbar · Luminous Velocity ── */
  .pmt-bar {
    display: flex; align-items: center; justify-content: space-between;
    padding: .875rem 1.25rem;
    position: fixed; top: 0; left: 0; right: 0; z-index: 40;
    background: rgba(5,20,36,0.88);
    backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
    border-bottom: 1px solid rgba(183,196,255,0.07);
    height: 56px; box-sizing: border-box;
  }
  @media (min-width: 768px) { .pmt-bar { display: none; } }

  .pmt-brand {
    display: flex; align-items: center; gap: .5rem; text-decoration: none;
    border-radius: .375rem;
  }
  .pmt-brand:focus-visible { outline: 2.5px solid #0052ff; outline-offset: 3px; }
  .pmt-brand-name {
    font-family: var(--font-montserrat), sans-serif;
    font-weight: 700; font-size: 1.0625rem; color: #b7c4ff; letter-spacing: -.025em;
  }

  .pmt-right { display: flex; align-items: center; gap: .625rem; }
  .pmt-avatar {
    width: 2rem; height: 2rem; border-radius: 9999px; flex-shrink: 0;
    background: rgba(0,82,255,0.20); border: 1px solid rgba(183,196,255,0.18);
    display: flex; align-items: center; justify-content: center;
    overflow: hidden;
    font-family: var(--font-montserrat), sans-serif;
    font-size: .5rem; font-weight: 800; color: #b7c4ff;
  }
  .pmt-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }

  .pmt-signout {
    background: rgba(0,219,233,0.10); border: 1px solid rgba(0,219,233,0.20);
    border-radius: 9999px; padding: .25rem .75rem;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .625rem; font-weight: 700; letter-spacing: .04em;
    color: #00dbe9; cursor: pointer; transition: background .15s;
  }
  .pmt-signout:hover { background: rgba(0,219,233,0.20); }
  .pmt-signout:focus-visible { outline: 2.5px solid #0052ff; outline-offset: 2px; }
`

type Props = {
  displayName: string
  initials: string
  avatarUrl: string | null
}

export default function PlayerMobileTopbar({ displayName, initials, avatarUrl }: Props) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <header className="pmt-bar" aria-label="Barra superior móvil">
        <Link href="/jugador" className="pmt-brand" aria-label="Ir al panel">
          <BrandMark size={26} color="#c8d4ff" />
          <BrandWordmark size={13} color="#c8d4ff" />
        </Link>
        <div className="pmt-right">
          <div className="pmt-avatar" aria-hidden="true">
            {avatarUrl
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={avatarUrl} alt={displayName} referrerPolicy="no-referrer" />
              : <span>{initials}</span>}
          </div>
          <button
            className="pmt-signout"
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
