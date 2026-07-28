import type { CSSProperties } from 'react'

/** Shared skeleton style helpers for loading.tsx files */
export const sk = {
  bar: (w: number | string, h: number, r = 6): CSSProperties => ({
    width: typeof w === 'number' ? `${w}px` : w,
    height: `${h}px`,
    borderRadius: `${r}px`,
    background: 'rgba(183,196,255,0.07)',
    flexShrink: 0,
  }),
  card: (extra?: CSSProperties): CSSProperties => ({
    background: 'var(--lv-bg-card)',
    border: '1px solid var(--lv-border)',
    borderRadius: '1rem',
    ...extra,
  }),
}
