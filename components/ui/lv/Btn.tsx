'use client'

import type { AnchorHTMLAttributes, ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react'
import Link from 'next/link'

type BtnVariant = 'primary' | 'glass' | 'ghost' | 'danger'

const VARIANT_BASE: Record<BtnVariant, CSSProperties> = {
  primary: {
    background: '#0052ff',
    color: '#fff',
    border: 'none',
    boxShadow: '0 0 20px rgba(0,82,255,0.35)',
  },
  glass: {
    background: 'rgba(18,33,49,0.50)',
    color: '#d4e4fa',
    border: '1px solid rgba(183,196,255,0.15)',
    backdropFilter: 'blur(8px)',
    WebkitBackdropFilter: 'blur(8px)',
  },
  ghost: {
    background: 'transparent',
    color: '#b7c4ff',
    border: '1px solid rgba(183,196,255,0.20)',
  },
  danger: {
    background: 'rgba(255,107,107,0.12)',
    color: '#ff6b6b',
    border: '1px solid rgba(255,107,107,0.25)',
  },
}

type BtnSize = 'sm' | 'md' | 'lg'

const SIZE_STYLES: Record<BtnSize, CSSProperties> = {
  sm: { padding: '0.375rem 1rem', fontSize: '0.75rem' },
  md: { padding: '0.75rem 1.75rem', fontSize: '0.875rem' },
  lg: { padding: '0.875rem 2.25rem', fontSize: '0.9375rem' },
}

interface BtnBaseProps {
  children: ReactNode
  variant?: BtnVariant
  size?: BtnSize
  fullWidth?: boolean
  style?: CSSProperties
  className?: string
}

type BtnAsButton = BtnBaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined }

type BtnAsLink = BtnBaseProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }

type BtnProps = BtnAsButton | BtnAsLink

const BASE_STYLE: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.5rem',
  borderRadius: '9999px',
  fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
  fontWeight: 700,
  letterSpacing: '0.02em',
  textDecoration: 'none',
  cursor: 'pointer',
  transition: 'box-shadow 0.2s, transform 0.2s, background 0.2s, border-color 0.2s',
  flexShrink: 0,
  outline: 'none',
}

export function LvBtn({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth,
  style,
  className,
  href,
  ...rest
}: BtnProps) {
  const merged: CSSProperties = {
    ...BASE_STYLE,
    ...VARIANT_BASE[variant],
    ...SIZE_STYLES[size],
    ...(fullWidth ? { width: '100%', justifyContent: 'center' } : {}),
    ...style,
  }

  if (href !== undefined) {
    return (
      <Link href={href} style={merged} className={className} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {children}
      </Link>
    )
  }

  return (
    <button
      type="button"
      style={merged}
      className={className}
      {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {children}
    </button>
  )
}
