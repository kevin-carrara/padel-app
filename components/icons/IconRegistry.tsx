import {
  SquaresFour,
  CalendarDots,
  Buildings,
  ChartLineUp,
  Gear,
  Headset,
  Plus,
  Users,
  SignOut,
  TennisBall,
  UserCircle,
} from '@phosphor-icons/react/dist/ssr'
import type { AppIconProps, IconName } from './types'

type PhosphorWeight = 'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone'

type PhosphorIconComponent = React.ComponentType<{
  size?: number | string
  weight?: PhosphorWeight
  color?: string
  className?: string
  'aria-hidden'?: boolean | 'true' | 'false'
}>

const REGISTRY: Record<IconName, PhosphorIconComponent> = {
  dashboard: SquaresFour,
  calendar:  CalendarDots,
  courts:    Buildings,
  finance:   ChartLineUp,
  settings:  Gear,
  support:   Headset,
  plus:      Plus,
  bookings:  Users,
  signout:   SignOut,
  brand:     TennisBall,
  profile:   UserCircle,
}

export function AppIcon({
  name,
  size = 20,
  variant = 'outline',
  className,
  color,
}: AppIconProps) {
  const Icon = REGISTRY[name]
  const weight: PhosphorWeight = variant === 'filled' ? 'fill' : 'regular'
  return (
    <Icon
      size={size}
      weight={weight}
      color={color}
      className={className}
      aria-hidden="true"
    />
  )
}
