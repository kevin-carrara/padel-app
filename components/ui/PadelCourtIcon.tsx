import type { CSSProperties } from 'react'

/**
 * Top-down padel court icon.
 * Works in both Server and Client Components (pure SVG, no hooks).
 *
 * stroke weights are calibrated for 20-40px rendered sizes:
 * at 20px (scale = 20/256 ≈ 0.078), strokeWidth 22 → ~1.7px visible.
 */
export function PadelCourtIcon({
  size = 20,
  color = 'currentColor',
  style,
  'aria-hidden': ariaHidden,
}: {
  size?: number
  color?: string
  style?: CSSProperties
  'aria-hidden'?: boolean | 'true' | 'false'
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 256 256"
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={ariaHidden ?? true}
      style={style}
    >
      {/* Outer walls — thick so they're readable at 20px */}
      <rect x="8" y="64" width="240" height="128" rx="6" strokeWidth="22" />

      {/* Net — center horizontal, slightly thinner than walls */}
      <line x1="19" y1="128" x2="237" y2="128" strokeWidth="18" />

      {/* Service lines — parallel to net, ~35% from center */}
      <line x1="19" y1="103" x2="237" y2="103" strokeWidth="14" />
      <line x1="19" y1="153" x2="237" y2="153" strokeWidth="14" />

      {/* Center service line — connects the two service lines at midpoint */}
      <line x1="128" y1="103" x2="128" y2="153" strokeWidth="14" />
    </svg>
  )
}
