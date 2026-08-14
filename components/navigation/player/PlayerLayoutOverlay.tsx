import PlayerDesktopSidebar from './PlayerDesktopSidebar'
import PlayerMobileTopbar from './PlayerMobileTopbar'
import PlayerMobileFloatingDock from './PlayerMobileFloatingDock'

const css = `
  /* ── PlayerLayoutOverlay: nav overlay for non-jugador routes ── */

  /* Desktop: push content right so it doesn't sit under the sidebar */
  .plo-content { position: relative; }
  @media (min-width: 768px) { .plo-content { margin-left: 256px; } }

  /* Suppress pages' own generic navbars */
  .plo-content .cd-nav,
  .plo-content .pb-topnav,
  .plo-content .pb-mobile-nav,
  .plo-content .pp-topnav,
  .plo-content .pp-bottomnav { display: none !important; }

  /* Suppress duplicate background meshes */
  .plo-content .cd-bg-mesh,
  .plo-content .pp-bg-mesh { display: none !important; }

  /* Clubes page: cd-main had 8rem top padding for the hidden nav.
     Reduce to just clear the 56px mobile player topbar. */
  .plo-content .cd-main { padding-top: 4.5rem !important; }
  @media (min-width: 768px) {
    .plo-content .cd-main { padding-top: 2rem !important; }
  }

  /* Profile page: pp-main had its own top-padding for the hidden pp-topnav */
  .plo-content .pp-main { padding-top: 4.5rem !important; }
  @media (min-width: 768px) {
    .plo-content .pp-main { padding-top: 2rem !important; }
  }

  /* Book page: hero starts at y=0 — on mobile add top margin to clear player topbar */
  @media (max-width: 767px) {
    .plo-content .pb-hero { margin-top: 56px; }
  }
`

type Props = {
  displayName: string
  initials: string
  avatarUrl: string | null
  children: React.ReactNode
}

export function PlayerLayoutOverlay({ displayName, initials, avatarUrl, children }: Props) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <PlayerDesktopSidebar
        displayName={displayName}
        initials={initials}
        avatarUrl={avatarUrl}
      />
      <PlayerMobileTopbar
        displayName={displayName}
        initials={initials}
        avatarUrl={avatarUrl}
      />
      <PlayerMobileFloatingDock />
      <div className="plo-content">
        {children}
      </div>
    </>
  )
}
