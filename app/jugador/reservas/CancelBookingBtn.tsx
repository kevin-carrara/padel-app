'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

export function CancelBookingBtn({ bookingId }: { bookingId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [confirm, setConfirm] = useState(false)

  async function handleCancel() {
    setLoading(true)
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'cancelled', cancelReason: 'Cancelado por el jugador' }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error ?? 'Error al cancelar')
        return
      }
      toast.success('Reserva cancelada')
      router.refresh()
    } catch {
      toast.error('Error de red')
    } finally {
      setLoading(false)
      setConfirm(false)
    }
  }

  if (confirm) {
    return (
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        <button
          onClick={handleCancel}
          disabled={loading}
          style={{
            background: 'rgba(147,0,10,0.30)',
            color: '#ffb4ab',
            border: '1px solid rgba(255,180,171,0.30)',
            borderRadius: '0.5rem',
            padding: '0.5rem 1rem',
            fontSize: '0.8rem', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
            fontFamily: 'var(--font-montserrat)', opacity: loading ? 0.5 : 1,
            transition: 'background 0.2s',
          }}
        >
          {loading ? 'Cancelando…' : 'Sí, cancelar'}
        </button>
        <button
          onClick={() => setConfirm(false)}
          style={{
            background: 'transparent',
            color: 'rgba(195,197,217,0.55)',
            border: 'none',
            fontSize: '0.8rem', cursor: 'pointer',
            fontFamily: 'var(--font-inter)',
          }}
        >
          Volver
        </button>
      </div>
    )
  }

  return (
    <button
      onClick={() => setConfirm(true)}
      style={{
        background: 'transparent',
        color: 'rgba(255,180,171,0.70)',
        border: '1px solid rgba(255,180,171,0.20)',
        borderRadius: '0.5rem',
        padding: '0.5rem 1rem',
        fontSize: '0.8rem',
        fontWeight: 600,
        cursor: 'pointer',
        fontFamily: 'var(--font-montserrat)',
        transition: 'color 0.2s, background 0.2s',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLButtonElement).style.color = '#ffb4ab';
        (e.currentTarget as HTMLButtonElement).style.background = 'rgba(147,0,10,0.15)'
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,180,171,0.70)';
        (e.currentTarget as HTMLButtonElement).style.background = 'transparent'
      }}
    >
      Cancelar
    </button>
  )
}
