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
            background: '#c0392b', color: '#fff', border: 'none',
            borderRadius: '8px', padding: '0.35rem 0.875rem',
            fontSize: '0.78rem', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
            fontFamily: 'var(--font-montserrat)', opacity: loading ? 0.6 : 1,
          }}
        >
          {loading ? 'Cancelando…' : 'Sí, cancelar'}
        </button>
        <button
          onClick={() => setConfirm(false)}
          style={{
            background: 'transparent', color: 'rgba(52,37,47,0.5)', border: 'none',
            fontSize: '0.78rem', cursor: 'pointer', fontFamily: 'var(--font-inter)',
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
        color: 'rgba(192,57,43,0.75)',
        border: '1px solid rgba(192,57,43,0.25)',
        borderRadius: '8px',
        padding: '0.35rem 0.875rem',
        fontSize: '0.78rem',
        fontWeight: 600,
        cursor: 'pointer',
        fontFamily: 'var(--font-montserrat)',
      }}
    >
      Cancelar
    </button>
  )
}
