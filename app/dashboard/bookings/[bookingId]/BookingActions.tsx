'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { PencilSimple, X } from '@phosphor-icons/react'

interface BookingActionsProps {
  bookingId: string
  playerName: string
  startTime: string
  status: string
}

const baCss = `
  /* ── BookingActions · Luminous Velocity ── */
  .ba-btn-edit {
    display: flex; align-items: center; gap: .5rem; padding: .75rem 1.375rem;
    border-radius: .75rem; border: 1px solid rgba(183,196,255,0.20);
    background: rgba(183,196,255,0.07);
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6875rem; font-weight: 700; letter-spacing: .08em;
    text-transform: uppercase; color: #b7c4ff; cursor: pointer;
    transition: background .2s, border-color .2s;
  }
  .ba-btn-edit:hover { background: rgba(183,196,255,0.14); border-color: rgba(183,196,255,0.35); }

  .ba-btn-cancel {
    display: flex; align-items: center; gap: .5rem; padding: .75rem 1.375rem;
    border-radius: .75rem; border: 1px solid rgba(255,107,107,0.30);
    background: rgba(255,107,107,0.08);
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6875rem; font-weight: 700; letter-spacing: .08em;
    text-transform: uppercase; color: #ff6b6b; cursor: pointer;
    transition: background .2s, border-color .2s;
  }
  .ba-btn-cancel:hover:not(:disabled) { background: rgba(255,107,107,0.16); border-color: rgba(255,107,107,0.45); }
  .ba-btn-cancel:disabled { opacity: .5; cursor: not-allowed; }

  /* Modal */
  .ba-overlay {
    position: fixed; inset: 0; z-index: 200;
    background: rgba(5,20,36,0.88); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
    display: flex; align-items: center; justify-content: center; padding: 1rem;
  }
  @keyframes ba-slidein {
    from { opacity: 0; transform: translateY(20px) scale(.97); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
  }
  .ba-modal {
    max-width: 440px; width: 100%;
    background: rgba(12,27,44,0.98);
    backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
    border: 1px solid rgba(183,196,255,0.12);
    border-top-color: rgba(183,196,255,0.22);
    border-left-color: rgba(183,196,255,0.18);
    border-radius: 1.5rem; padding: 2rem;
    box-shadow: 0 24px 64px rgba(0,0,0,0.60);
    animation: ba-slidein .2s cubic-bezier(.25,.46,.45,.94) both;
  }
  .ba-modal-title {
    font-family: var(--font-montserrat), sans-serif; font-weight: 800;
    font-size: 1.25rem; color: #d4e4fa; margin: 0 0 .375rem;
  }
  .ba-modal-sub {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .875rem; color: rgba(195,197,217,0.50); margin: 0 0 1.75rem; line-height: 1.5;
  }
  .ba-modal-label {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5625rem; font-weight: 700; letter-spacing: .14em;
    text-transform: uppercase; color: rgba(195,197,217,0.45);
    display: block; margin-bottom: .5rem;
  }
  .ba-modal-input {
    width: 100%; padding: .75rem 1rem; border-radius: .75rem; box-sizing: border-box;
    background: rgba(39,54,71,0.40); border: 1px solid rgba(183,196,255,0.15);
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .875rem; color: #d4e4fa; outline: none;
    transition: border-color .2s; margin-bottom: 1.5rem;
  }
  .ba-modal-input::placeholder { color: rgba(195,197,217,0.28); }
  .ba-modal-input:focus { border-color: rgba(0,82,255,0.50); box-shadow: 0 0 0 3px rgba(0,82,255,0.12); }
  .ba-modal-error {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .8rem; color: #ff6b6b; margin: 0 0 1rem;
  }
  .ba-modal-actions { display: flex; gap: .75rem; }
  .ba-confirm-btn {
    flex: 1; padding: .75rem 1rem; border-radius: .75rem; border: none; cursor: pointer;
    font-family: var(--font-montserrat), sans-serif; font-weight: 700; font-size: .875rem;
    background: rgba(255,107,107,0.80); color: #fff;
    transition: background .2s, opacity .2s;
  }
  .ba-confirm-btn:hover:not(:disabled) { background: #ff6b6b; }
  .ba-confirm-btn:disabled { opacity: .5; cursor: not-allowed; }
  .ba-back-btn {
    padding: .75rem 1.25rem; border-radius: .75rem; cursor: pointer;
    background: transparent; color: rgba(195,197,217,0.50);
    border: 1px solid rgba(183,196,255,0.15);
    font-family: var(--font-montserrat), sans-serif; font-weight: 600; font-size: .875rem;
    transition: border-color .2s;
  }
  .ba-back-btn:hover:not(:disabled) { border-color: rgba(183,196,255,0.30); color: rgba(195,197,217,0.80); }
  .ba-back-btn:disabled { opacity: .5; cursor: not-allowed; }
`

export default function BookingActions({ bookingId, playerName, startTime, status }: BookingActionsProps) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const isCancellable = status !== 'cancelled' && status !== 'completed'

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
    weekday: 'long', day: '2-digit', month: 'short',
    hour: '2-digit', minute: '2-digit',
  })

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: baCss }} />

      <div style={{ display: 'flex', gap: '.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <button
          className="ba-btn-edit"
          type="button"
          onClick={() => { /* edit route TBD */ }}
        >
          <PencilSimple size={15} aria-hidden="true" />
          Editar reserva
        </button>

        {isCancellable && (
          <button
            className="ba-btn-cancel"
            type="button"
            onClick={() => setOpen(true)}
            disabled={isPending}
          >
            <X size={15} aria-hidden="true" />
            Cancelar reserva
          </button>
        )}
      </div>

      {open && (
        <div
          className="ba-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Cancelar reserva"
          onClick={e => { if (e.target === e.currentTarget && !isPending) { setOpen(false); setError('') } }}
        >
          <div className="ba-modal">
            <h2 className="ba-modal-title">Cancelar reserva</h2>
            <p className="ba-modal-sub">
              <strong style={{ color: '#d4e4fa' }}>{playerName}</strong>
              {' — '}{timeLabel}
            </p>

            <label className="ba-modal-label" htmlFor="ba-cancel-reason">
              Motivo (opcional)
            </label>
            <input
              id="ba-cancel-reason"
              className="ba-modal-input"
              type="text"
              value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder="Ej: El jugador avisó que no puede"
              disabled={isPending}
            />

            {error && <p className="ba-modal-error">⚠ {error}</p>}

            <div className="ba-modal-actions">
              <button
                className="ba-confirm-btn"
                onClick={handleCancel}
                disabled={isPending}
              >
                {isPending ? 'Cancelando…' : 'Confirmar cancelación'}
              </button>
              <button
                className="ba-back-btn"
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
