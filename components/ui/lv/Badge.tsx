import type { CSSProperties, HTMLAttributes, ReactNode } from 'react'

type BadgeVariant = 'confirmed' | 'cancelled' | 'no_show' | 'completed' | 'active' | 'neutral' | 'accent'

const VARIANT_STYLES: Record<BadgeVariant, CSSProperties> = {
  confirmed: {
    background: 'rgba(0,219,233,0.10)',
    border: '1px solid rgba(0,219,233,0.30)',
    color: '#00dbe9',
  },
  cancelled: {
    background: 'rgba(255,107,107,0.10)',
    border: '1px solid rgba(255,107,107,0.25)',
    color: '#ff6b6b',
  },
  no_show: {
    background: 'rgba(195,197,217,0.08)',
    border: '1px solid rgba(195,197,217,0.15)',
    color: 'rgba(195,197,217,0.60)',
  },
  completed: {
    background: 'rgba(183,196,255,0.10)',
    border: '1px solid rgba(183,196,255,0.20)',
    color: '#b7c4ff',
  },
  active: {
    background: 'rgba(0,219,233,0.12)',
    border: '1px solid rgba(0,219,233,0.30)',
    color: '#00dbe9',
  },
  neutral: {
    background: 'rgba(183,196,255,0.08)',
    border: '1px solid rgba(183,196,255,0.15)',
    color: '#c3c5d9',
  },
  accent: {
    background: 'rgba(0,82,255,0.12)',
    border: '1px solid rgba(0,82,255,0.25)',
    color: '#b7c4ff',
  },
}

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode
  variant?: BadgeVariant
}

export function LvBadge({ children, variant = 'neutral', style, ...props }: BadgeProps) {
  const base: CSSProperties = {
    display: 'inline-block',
    padding: '0.3125rem 1rem',
    borderRadius: '9999px',
    fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
    fontSize: '0.625rem',
    fontWeight: 700,
    letterSpacing: '0.10em',
    textTransform: 'uppercase',
    ...VARIANT_STYLES[variant],
    ...style,
  }
  return (
    <span style={base} {...props}>
      {children}
    </span>
  )
}
