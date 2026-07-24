'use client'
import { useEffect } from 'react'

export function NavScrollEffect({ headerId, scrolledClass }: { headerId: string; scrolledClass: string }) {
  useEffect(() => {
    const h = document.getElementById(headerId)
    if (!h) return
    const handler = () => h.classList.toggle(scrolledClass, window.scrollY > 50)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [headerId, scrolledClass])
  return null
}
