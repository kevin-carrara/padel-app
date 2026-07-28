import type { CSSProperties, HTMLAttributes, ReactNode } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  /** Extra padding. Defaults to '1.75rem'. */
  padding?: string | number
  /** Border-radius override. Defaults to '1.5rem'. */
  radius?: string | number
  /** Increase glass blur. Defaults to 16. */
  blur?: number
}

export function LvCard({
  children,
  padding = '1.75rem',
  radius = '1.5rem',
  blur = 16,
  style,
  ...props
}: CardProps) {
  const base: CSSProperties = {
    background: 'rgba(18,33,49,0.40)',
    backdropFilter: `blur(${blur}px)`,
    WebkitBackdropFilter: `blur(${blur}px)`,
    border: '1px solid rgba(183,196,255,0.10)',
    borderRadius: typeof radius === 'number' ? `${radius}px` : radius,
    padding: typeof padding === 'number' ? `${padding}px` : padding,
  }
  return (
    <div style={{ ...base, ...style }} {...props}>
      {children}
    </div>
  )
}
