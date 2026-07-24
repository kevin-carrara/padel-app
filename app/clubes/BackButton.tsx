'use client'
import { useRouter } from 'next/navigation'

export function BackButton() {
  const router = useRouter()
  return (
    <button
      onClick={() => router.back()}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
        padding: '0.375rem 0.875rem', borderRadius: '0.5rem',
        background: 'transparent', border: '1px solid rgba(255,255,255,0.2)',
        color: 'rgba(255,255,255,0.75)', fontFamily: 'var(--font-montserrat)',
        fontWeight: 600, fontSize: '0.8125rem', cursor: 'pointer',
        transition: 'border-color 0.15s, color 0.15s',
      }}
    >
      ← Volver
    </button>
  )
}
