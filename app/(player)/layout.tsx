import { getShellProps } from '@/components/navigation/getShellProps'
import { PlayerLayoutOverlay } from '@/components/navigation/player'
import { AdminLayoutOverlay } from '@/components/navigation/admin'

export default async function PlayerGroupLayout({ children }: { children: React.ReactNode }) {
  const shell = await getShellProps()

  if (shell?.kind === 'player') {
    return (
      <PlayerLayoutOverlay
        displayName={shell.displayName}
        initials={shell.initials}
        avatarUrl={shell.avatarUrl}
      >
        {children}
      </PlayerLayoutOverlay>
    )
  }

  if (shell?.kind === 'admin') {
    return (
      <AdminLayoutOverlay userName={shell.userName}>
        {children}
      </AdminLayoutOverlay>
    )
  }

  return <>{children}</>
}
