'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'

interface CancelBookingButtonProps {
  bookingId: string
  playerName: string
  startTime: string
}

const cbCss = `
  /* ── CancelBookingButton · Luminous Velocity ── */
  .cb-trigger {
    display: inline-flex; align-items: center; gap: 4px;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6875rem; font-weight: 700; letter-spacing: .06em; text-transform: uppercase;
    color: #ff6b6b;
    background: rgba(255,107,107,0.08); border: 1px solid rgba(255,107,107,0.22);
    border-radius: 6px; padding: 3px 10px;
    cursor: pointer; transition: background .15s, border-color .15s; white-space: nowrap;
  }
  .cb-trigger:hover { background: rgba(255,107,107,0.16); border-color: rgba(255,107,107,0.38); }
  .cb-trigger:disabled { opacity: .45; cursor: not-allowed; }

  .cb-overlay {
    position: fixed; inset: 0; z-index: 200;
    background: rgba(5,20,36,0.88); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
    display: flex; align-items: center; justify-content: center; padding: 1rem;
  }
  @keyframes cb-slidein {
    from { opacity: 0; transform: translateY(16px) scale(.97); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
  }
  .cb-modal {
    max-width: 420px; width: 100%;
    background: rgba(12,27,44,0.98);
    backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
    border: 1px solid rgba(183,196,255,0.12);
    border-top-color: rgba(183,196,255,0.22); border-left-color: rgba(183,196,255,0.18);
    border-radius: 1.5rem; padding: 2rem;
    box-shadow: 0 20px 60px rgba(0,0,0,0.55);
    animation: cb-slidein .2s cubic-bezier(.25,.46,.45,.94) both;
  }
  .cb-modal-title {
    font-family: var(--font-montserrat), sans-serif; font-weight: 800;
    font-size: 1.25rem; color: #d4e4fa; margin: 0 0 .375rem;
  }
  .cb-modal-sub {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .875rem; color: rgba(195,197,217,0.50); margin: 0 0 1.75rem; line-height: 1.5;
  }
  .cb-modal-label {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5625rem; font-weight: 700; letter-spacing: .14em; text-transform: uppercase;
    color: rgba(195,197,217,0.45); display: block; margin-bottom: .5rem;
  }
  .cb-modal-input {
    width: 100%; padding: .75rem 1rem; border-radius: .75rem; box-sizing: border-box;
    background: rgba(39,54,71,0.40); border: 1px solid rgba(183,196,255,0.15);
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .875rem; color: #d4e4fa; outline: none;
    transition: border-color .2s; margin-bottom: 1.5rem;
  }
  .cb-modal-input::placeholder { color: rgba(195,197,217,0.28); }
  .cb-modal-input:focus { border-color: rgba(0,82,255,0.50); box-shadow: 0 0 0 3px rgba(0,82,255,0.12); }
  .cb-modal-error {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .8rem; color: #ff6b6b; margin: 0 0 1rem;
  }
  .cb-modal-actions { display: flex; gap: .75rem; }
  .cb-confirm-btn {
    flex: 1; padding: .75rem 1rem; border-radius: .75rem; border: none; cursor: pointer;
    font-family: var(--font-montserrat), sans-serif; font-weight: 700; font-size: .875rem;
    background: rgba(255,107,107,0.80); color: #fff; transition: background .2s, opacity .2s;
  }
  .cb-confirm-btn:hover:not(:disabled) { background: #ff6b6b; }
  .cb-confirm-btn:disabled { opacity: .5; cursor: not-allowed; }
  .cb-back-btn {
    padding: .75rem 1.25rem; border-radius: .75rem; cursor: pointer; background: transparent;
    color: rgba(195,197,217,0.50); border: 1px solid rgba(183,196,255,0.15);
    font-family: var(--font-montserrat), sans-serif; font-weight: 600; font-size: .875rem;
    transition: border-color .2s;
  }
  .cb-back-btn:hover:not(:disabled) { border-color: rgba(183,196,255,0.30); color: rgba(195,197,217,0.80); }
  .cb-back-btn:disabled { opacity: .5; cursor: not-allowed; }
`

export default function CancelBookingButton({ bookingId, playerName, startTime }: CancelBookingButtonProps) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  function handleCancel() {
    setError('')
    startTransition(async () => {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'cancelled', cancelReason: reason || null }),
      })
      if (res.ok) {
        setOpen(false)
        router.refresh()
      } else {
        const data = await res.json()
        setError(data.error ?? 'Error al cancelar')
      }
    })
  }

  const timeLabel = new Date(startTime).toLocaleDateString('es-AR', {
    timeZone: 'America/Argentina/Buenos_Aires',
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
  })

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: cbCss }} />

      <button
        className="cb-trigger"
        type="button"
        onClick={() => setOpen(true)}
        disabled={isPending}
      >
        Cancelar
      </button>

      {open && (
        <div
          className="cb-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Cancelar reserva"
          onClick={e => { if (e.target === e.currentTarget && !isPending) { setOpen(false); setError('') } }}
        >
          <div className="cb-modal">
            <h2 className="cb-modal-title">Cancelar reserva</h2>
            <p className="cb-modal-sub">
              <strong style={{ color: '#d4e4fa' }}>{playerName}</strong>
              {' — '}{timeLabel}
            </p>

            <label className="cb-modal-label" htmlFor="cb-reason">
              Motivo (opcional)
            </label>
            <input
              id="cb-reason"
              className="cb-modal-input"
              type="text"
              value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder="Ej: El jugador avisó que no puede"
              disabled={isPending}
            />

            {error && <p className="cb-modal-error">⚠ {error}</p>}

            <div className="cb-modal-actions">
              <button
                className="cb-confirm-btn"
                onClick={handleCancel}
                disabled={isPending}
              >
                {isPending ? 'Cancelando…' : 'Confirmar cancelación'}
              </button>
              <button
                className="cb-back-btn"
                onClick={() => { setOpen(false); setError('') }}
                disabled={isPending}
              >
                Volver
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
