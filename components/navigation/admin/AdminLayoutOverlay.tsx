import DesktopSidebar from './DesktopSidebar'
import MobileTopbar from './MobileTopbar'
import MobileFloatingDock from './MobileFloatingDock'

const css = `
  /* ── AdminLayoutOverlay: nav overlay for non-dashboard routes ── */

  .alo-content { position: relative; }
  @media (min-width: 768px) { .alo-content { margin-left: 256px; } }

  /* Suppress pages' own generic navbars */
  .alo-content .cd-nav,
  .alo-content .pb-topnav,
  .alo-content .pb-mobile-nav { display: none !important; }

  /* Suppress duplicate background meshes */
  .alo-content .cd-bg-mesh { display: none !important; }

  /* Clubes page: reduce cd-main top padding (was 8rem for hidden nav) */
  .alo-content .cd-main { padding-top: 4.5rem !important; }
  @media (min-width: 768px) {
    .alo-content .cd-main { padding-top: 2rem !important; }
  }

  /* Book page: hero starts at y=0 — add top margin on mobile for admin topbar */
  @media (max-width: 767px) {
    .alo-content .pb-hero { margin-top: 56px; }
  }
`

type Props = {
  userName: string
  children: React.ReactNode
}

export function AdminLayoutOverlay({ userName, children }: Props) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <DesktopSidebar />
      <MobileTopbar userName={userName} />
      <MobileFloatingDock />
      <div className="alo-content">
        {children}
      </div>
    </>
  )
}
