export type IconName =
  | 'dashboard'
  | 'calendar'
  | 'courts'
  | 'finance'
  | 'settings'
  | 'support'
  | 'plus'
  | 'bookings'
  | 'signout'
  | 'brand'
  | 'profile'

export interface AppIconProps {
  name: IconName
  size?: number
  variant?: 'outline' | 'filled'
  className?: string
  color?: string
}
