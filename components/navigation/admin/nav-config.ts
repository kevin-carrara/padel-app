import type { IconName } from '@/components/icons/types'

export interface NavItem {
  id: string
  label: string
  href: string
  iconName: IconName
  mobileVisible: boolean
  desktopVisible: boolean
  exact?: boolean
}

export interface FooterAction {
  label: string
  href: string
  iconName: IconName
}

/**
 * Single source of truth for admin navigation.
 * mobileVisible  → rendered in MobileFloatingDock (<768px)
 * desktopVisible → rendered in DesktopSidebar  (≥768px)
 */
export const NAV_ITEMS: NavItem[] = [
  {
    id: 'panel',
    label: 'Panel',
    href: '/dashboard',
    iconName: 'dashboard',
    mobileVisible: true,
    desktopVisible: true,
    exact: true,
  },
  {
    id: 'agenda',
    label: 'Agenda',
    href: '/dashboard/calendar',
    iconName: 'calendar',
    mobileVisible: false,
    desktopVisible: true,
  },
  {
    id: 'finanzas',
    label: 'Finanzas',
    href: '/dashboard/finances',
    iconName: 'finance',
    mobileVisible: true,
    desktopVisible: true,
  },
  {
    id: 'agenda-mobile',
    label: 'Agenda',
    href: '/dashboard/calendar',
    iconName: 'calendar',
    mobileVisible: true,
    desktopVisible: false,
  },
  {
    id: 'mi-club',
    label: 'Mi Club',
    href: '/dashboard/settings',
    iconName: 'courts',
    mobileVisible: true,
    desktopVisible: true,
  },
]

export const FOOTER_ACTIONS: Record<'newBooking' | 'support', FooterAction> = {
  newBooking: {
    label: 'Nueva Reserva',
    href: '/dashboard/bookings/new',
    iconName: 'plus',
  },
  support: {
    label: 'Soporte',
    href: 'mailto:soporte@ajpadelclub.com',
    iconName: 'support',
  },
}
