import type { IconName } from '@/components/icons/types'

export interface PlayerNavItem {
  id: string
  label: string
  href: string
  iconName: IconName
  mobileVisible: boolean
  desktopVisible: boolean
  exact?: boolean
  disabled?: boolean
}

/**
 * Single source of truth for player navigation.
 * mobileVisible  → rendered in PlayerMobileFloatingDock (<768px)
 * desktopVisible → rendered in PlayerDesktopSidebar    (≥768px)
 */
export const PLAYER_NAV_ITEMS: PlayerNavItem[] = [
  {
    id: 'panel',
    label: 'Panel',
    href: '/jugador',
    iconName: 'dashboard',
    mobileVisible: true,
    desktopVisible: true,
    exact: true,
  },
  {
    id: 'clubes',
    label: 'Clubes',
    href: '/clubes',
    iconName: 'courts',
    mobileVisible: true,
    desktopVisible: true,
  },
  {
    id: 'reservas',
    label: 'Reservas',
    href: '/jugador/reservas',
    iconName: 'calendar',
    mobileVisible: true,
    desktopVisible: true,
  },
  {
    id: 'ligas',
    label: 'Ligas',
    href: '#',
    iconName: 'bookings',
    mobileVisible: false,
    desktopVisible: true,
    disabled: true,
  },
  {
    id: 'finanzas',
    label: 'Finanzas',
    href: '#',
    iconName: 'finance',
    mobileVisible: false,
    desktopVisible: true,
    disabled: true,
  },
  {
    id: 'perfil',
    label: 'Perfil',
    href: '/profile',
    iconName: 'profile',
    mobileVisible: true,
    desktopVisible: true,
  },
]
