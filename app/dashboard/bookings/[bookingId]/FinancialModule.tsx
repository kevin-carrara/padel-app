'use client'

import { useState, useEffect } from 'react'
import {
  Plus, PencilSimple, Trash, X, CurrencyDollar,
  CheckCircle, Clock, Receipt, Warning,
} from '@phosphor-icons/react'
import { TennisBallLoader } from '@/components/ui/TennisBallLoader'

// ─── Types ────────────────────────────────────────────────────────────────────
type Gasto = {
  id: string
  concepto: string
  categoria: string
  cantidad: number
  precioUnitario: number
  observaciones: string
  createdAt: string
}

type FormState = {
  concepto: string
  categoria: string
  cantidad: string
  precioUnitario: string
  observaciones: string
}

const CATEGORIAS = ['Bebidas', 'Equipamiento', 'Servicio', 'Multa', 'Otro']

const PAY_STATUS_META: Record<string, { label: string; color: string; bg: string; border: string }> = {
  pending:  { label: 'Pendiente',    color: '#f59e0b', bg: 'rgba(245,158,11,0.10)',  border: 'rgba(245,158,11,0.22)'  },
  partial:  { label: 'Parcial',      color: '#b7c4ff', bg: 'rgba(183,196,255,0.10)', border: 'rgba(183,196,255,0.22)' },
  paid:     { label: 'Pagado',       color: '#00dbe9', bg: 'rgba(0,219,233,0.10)',   border: 'rgba(0,219,233,0.22)'   },
  refunded: { label: 'Reembolsado',  color: '#c3c5d9', bg: 'rgba(195,197,217,0.10)', border: 'rgba(195,197,217,0.18)' },
}

const PAY_METHODS: Record<string, string> = {
  cash: 'Efectivo', mp: 'Mercado Pago', transfer: 'Transferencia',
}

// ─── Props ────────────────────────────────────────────────────────────────────
type Props = {
  bookingId: string
  amount: number
  initialPaidAmount: number
  paymentStatus: string
  paymentMethod: string | null
  createdAt: string
}

// ─── Component ────────────────────────────────────────────────────────────────
export function FinancialModule({
  bookingId, amount, initialPaidAmount, paymentStatus, paymentMethod, createdAt,
}: Props) {
  const [gastos, setGastos] = useState<Gasto[]>([])
  const [loadingExpenses, setLoadingExpenses] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [localPayStatus, setLocalPayStatus] = useState(paymentStatus)
  const [localMethod, setLocalMethod] = useState(paymentMethod ?? 'cash')
  const [paidAmount, setPaidAmount] = useState(String(initialPaidAmount))
  // Solo hay un monto parcial "real" guardado si el status ya era partial/paid al cargar la página
  const [paidAmountTouched, setPaidAmountTouched] = useState(paymentStatus !== 'pending')
  const [isSavingPayment, setIsSavingPayment] = useState(false)

  const [form, setForm] = useState<FormState>({
    concepto: '', categoria: 'Bebidas', cantidad: '', precioUnitario: '', observaciones: '',
  })

  // ─── Load persisted expenses on mount ────────────────────────────────────────
  useEffect(() => {
    fetch(`/api/bookings/${bookingId}/expenses`)
      .then(r => {
        if (!r.ok) return []
        return r.json()
      })
      .then((data: Array<{
        id: string; concepto: string; categoria: string
        cantidad: number; precioUnitario: string | number
        observaciones: string | null; createdAt: string
      }>) => {
        if (!Array.isArray(data)) return
        setGastos(data.map(e => ({
          id: e.id,
          concepto: e.concepto,
          categoria: e.categoria,
          cantidad: e.cantidad,
          precioUnitario: Number(e.precioUnitario),
          observaciones: e.observaciones ?? '',
          createdAt: e.createdAt,
        })))
      })
      .catch(console.error)
      .finally(() => setLoadingExpenses(false))
  }, [bookingId])

  // ─── Derived ─────────────────────────────────────────────────────────────────
  const extrasTotal = gastos.reduce((s, g) => s + g.cantidad * g.precioUnitario, 0)
  const grandTotal = amount + extrasTotal
  const paySt = PAY_STATUS_META[localPayStatus] ?? PAY_STATUS_META.pending

  const paidAmountNum = Math.min(grandTotal, Math.max(0, Number(paidAmount) || 0))
  const computedBalance = localPayStatus === 'paid'
    ? 0
    : localPayStatus === 'partial'
      ? grandTotal - paidAmountNum
      : grandTotal

  // Si se agregan gastos después de marcar pagado, desbloquear para cobrar la diferencia
  useEffect(() => {
    if (localPayStatus !== 'paid') return
    const paid = Math.max(0, Number(paidAmount) || 0)
    if (grandTotal > paid) {
      setLocalPayStatus('partial')
    }
  }, [grandTotal, localPayStatus, paidAmount])

  // Mientras no haya un monto editado a mano, el campo "a cobrar" sigue al total
  // (cancha + gastos) para que "Marcar como pagado" siempre cobre el total vigente
  useEffect(() => {
    if (paidAmountTouched) return
    setPaidAmount(String(grandTotal))
  }, [grandTotal, paidAmountTouched])

  // ─── Expense CRUD ────────────────────────────────────────────────────────────
  const openAdd = () => {
    setForm({ concepto: '', categoria: 'Bebidas', cantidad: '', precioUnitario: '', observaciones: '' })
    setEditId(null)
    setShowModal(true)
  }

  const openEdit = (g: Gasto) => {
    setForm({
      concepto: g.concepto,
      categoria: g.categoria,
      cantidad: String(g.cantidad),
      precioUnitario: String(g.precioUnitario),
      observaciones: g.observaciones,
    })
    setEditId(g.id)
    setShowModal(true)
  }

  const handleSave = async () => {
    if (!form.concepto.trim()) return
    const cantidad = Math.max(1, Number(form.cantidad) || 1)
    const precioUnitario = Math.max(0, Number(form.precioUnitario) || 0)
    const body = { concepto: form.concepto, categoria: form.categoria, cantidad, precioUnitario, observaciones: form.observaciones }

    setShowModal(false)

    if (editId) {
      const r = await fetch(`/api/bookings/${bookingId}/expenses/${editId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).catch(console.error)
      if (!r) return
      const updated = await (r as Response).json()
      setGastos(prev => prev.map(g => g.id === editId
        ? { ...g, ...updated, precioUnitario: Number(updated.precioUnitario), observaciones: updated.observaciones ?? '' }
        : g
      ))
    } else {
      const r = await fetch(`/api/bookings/${bookingId}/expenses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).catch(console.error)
      if (!r) return
      const created = await (r as Response).json()
      setGastos(prev => [...prev, {
        id: created.id,
        concepto: created.concepto,
        categoria: created.categoria,
        cantidad: created.cantidad,
        precioUnitario: Number(created.precioUnitario),
        observaciones: created.observaciones ?? '',
        createdAt: created.createdAt,
      }])
    }
  }

  const handleDelete = async (id: string) => {
    setDeleteId(null)
    setGastos(prev => prev.filter(g => g.id !== id))
    await fetch(`/api/bookings/${bookingId}/expenses/${id}`, { method: 'DELETE' })
      .catch(console.error)
  }

  // ─── Payment ─────────────────────────────────────────────────────────────────
  const handleMarkPaid = async () => {
    const val = Math.min(grandTotal, Math.max(0, Number(paidAmount) || 0))
    const newStatus = (val >= grandTotal || val === 0) ? 'paid' : 'partial'
    const newPaid = (val === 0) ? grandTotal : val

    setLocalPayStatus(newStatus)
    setPaidAmount(String(newPaid))
    setIsSavingPayment(true)

    await fetch(`/api/bookings/${bookingId}/payment`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentStatus: newStatus, paymentMethod: localMethod, paidAmount: newPaid }),
    }).catch(console.error)

    setIsSavingPayment(false)
  }

  // ─── Formatters ──────────────────────────────────────────────────────────────
  const fmtARS = (n: number) =>
    `$${n.toLocaleString('es-AR', { minimumFractionDigits: 0 })}`

  const fmtDate = (iso: string) =>
    new Date(iso).toLocaleString('es-AR', {
      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
      timeZone: 'America/Argentina/Buenos_Aires',
    })

  // ─── Timeline ────────────────────────────────────────────────────────────────
  type TLEvent = { id: string; label: string; time: string; color: string; icon: 'receipt' | 'clock' | 'check' }
  const tlEvents: TLEvent[] = [
    { id: 'created', label: 'Reserva creada', time: createdAt, color: '#b7c4ff', icon: 'receipt' },
    ...gastos.map<TLEvent>(g => ({
      id: `gasto-${g.id}`,
      label: `Gasto: ${g.concepto}`,
      time: g.createdAt,
      color: '#f59e0b',
      icon: 'clock',
    })),
    ...(localPayStatus === 'paid'
      ? [{ id: 'paid', label: 'Pago registrado', time: new Date().toISOString(), color: '#00dbe9', icon: 'check' as const }]
      : []
    ),
  ]

  const amountStr = fmtARS(amount)
  const extrasTotalStr = fmtARS(extrasTotal)
  const grandTotalStr = fmtARS(grandTotal)
  const balanceStr = fmtARS(computedBalance)

  return (
    <>
      {/* ── Modal ── */}
      {showModal && (
        <div
          className="fm-backdrop"
          onClick={() => setShowModal(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Agregar gasto"
        >
          <div className="fm-modal" onClick={e => e.stopPropagation()}>
            <div className="fm-modal-head">
              <h2 className="fm-modal-title">
                {editId ? 'Editar gasto' : 'Agregar gasto'}
              </h2>
              <button
                className="fm-close-btn"
                onClick={() => setShowModal(false)}
                aria-label="Cerrar"
              >
                <X size={16} />
              </button>
            </div>
            <div className="fm-modal-body">
              <div className="fm-field">
                <label className="fm-label" htmlFor="fm-concepto">Concepto</label>
                <input
                  id="fm-concepto"
                  className="fm-input"
                  type="text"
                  placeholder="Ej: Pack de bebidas"
                  value={form.concepto}
                  onChange={e => setForm(f => ({ ...f, concepto: e.target.value }))}
                />
              </div>
              <div className="fm-field">
                <label className="fm-label" htmlFor="fm-categoria">Categoría</label>
                <select
                  id="fm-categoria"
                  className="fm-select"
                  value={form.categoria}
                  onChange={e => setForm(f => ({ ...f, categoria: e.target.value }))}
                >
                  {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="fm-row-2">
                <div className="fm-field">
                  <label className="fm-label" htmlFor="fm-cantidad">Cantidad</label>
                  <input
                    id="fm-cantidad"
                    className="fm-input"
                    type="text"
                    inputMode="numeric"
                    value={form.cantidad}
                    onChange={e => setForm(f => ({ ...f, cantidad: e.target.value.replace(/[^0-9]/g, '') }))}
                  />
                </div>
                <div className="fm-field">
                  <label className="fm-label" htmlFor="fm-precio">Precio unit. ($)</label>
                  <input
                    id="fm-precio"
                    className="fm-input"
                    type="text"
                    inputMode="numeric"
                    value={form.precioUnitario}
                    onChange={e => setForm(f => ({ ...f, precioUnitario: e.target.value.replace(/[^0-9]/g, '') }))}
                  />
                </div>
              </div>
              <div className="fm-computed">
                <span className="fm-computed-label">Total</span>
                <span>{fmtARS((Number(form.cantidad) || 0) * (Number(form.precioUnitario) || 0))}</span>
              </div>
              <div className="fm-field">
                <label className="fm-label" htmlFor="fm-obs">Observaciones</label>
                <textarea
                  id="fm-obs"
                  className="fm-textarea"
                  placeholder="Notas opcionales…"
                  value={form.observaciones}
                  onChange={e => setForm(f => ({ ...f, observaciones: e.target.value }))}
                />
              </div>
            </div>
            <div className="fm-modal-foot">
              <button className="fm-btn-ghost" onClick={() => setShowModal(false)}>
                Cancelar
              </button>
              <button
                className="fm-btn-primary"
                onClick={handleSave}
                disabled={!form.concepto.trim()}
              >
                {editId ? 'Guardar cambios' : 'Agregar gasto'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── 3 cards: Resumen · Gastos · Pago ── */}
      <div className="fm-cards-grid">

      {/* Resumen financiero */}
      <div className="fm-card">
        <div className="fm-card-glow" style={{ background: 'rgba(0,82,255,0.08)' }} aria-hidden="true" />
        <div
          style={{
            position: 'absolute', top: 0, right: 0, padding: '1rem',
            opacity: .07, pointerEvents: 'none',
          }}
          aria-hidden="true"
        >
          <CurrencyDollar size={80} color="#b7c4ff" />
        </div>
        <div className="fm-card-inner">
          <h3 className="fm-card-title">
            <span
              className="fm-card-title-icon"
              style={{ background: 'rgba(183,196,255,0.08)', color: '#b7c4ff' }}
            >
              <CurrencyDollar size={18} />
            </span>
            Resumen financiero
          </h3>

          <div className="fm-fin-row">
            <span>Cancha (base)</span>
            <span className="fm-fin-val">{amountStr}</span>
          </div>

          {gastos.map(g => (
            <div key={g.id} className="fm-fin-row">
              <span>{g.concepto} × {g.cantidad}</span>
              <span className="fm-fin-val">{fmtARS(g.cantidad * g.precioUnitario)}</span>
            </div>
          ))}

          {extrasTotal > 0 && (
            <div className="fm-fin-row">
              <span>Subtotal extras</span>
              <span className="fm-fin-val">{extrasTotalStr}</span>
            </div>
          )}

          <div className="fm-fin-divider" />

          <div className="fm-fin-total">
            <span className="fm-fin-total-label">Total</span>
            <span className="fm-fin-total-amount">{grandTotalStr}</span>
          </div>
        </div>
      </div>

      {/* ── Otros gastos ── */}
      <div className="fm-card">
        <div className="fm-card-glow" style={{ background: 'rgba(245,158,11,0.06)' }} aria-hidden="true" />
        <div className="fm-card-inner">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <h3 className="fm-card-title" style={{ margin: 0 }}>
              <span
                className="fm-card-title-icon"
                style={{ background: 'rgba(245,158,11,0.10)', color: '#f59e0b' }}
              >
                <Receipt size={18} />
              </span>
              Otros gastos
            </h3>
            <button
              onClick={openAdd}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '.3rem',
                padding: '.3rem .75rem', borderRadius: '.625rem',
                background: 'rgba(0,82,255,0.14)', border: '1px solid rgba(0,82,255,0.28)',
                color: '#b7c4ff',
                fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
                fontSize: '.6875rem', fontWeight: 700, cursor: 'pointer',
                transition: 'all .15s',
              }}
            >
              <Plus size={12} weight="bold" />
              Agregar
            </button>
          </div>

          {loadingExpenses ? (
            <div className="fm-empty-gastos"><TennisBallLoader variant="inline" label="Cargando gastos…" /></div>
          ) : gastos.length === 0 ? (
            <div className="fm-empty-gastos">
              Sin gastos adicionales registrados
            </div>
          ) : (
            <div className="fm-gasto-list">
              {gastos.map(g => (
                <div key={g.id}>
                  {deleteId === g.id ? (
                    <div className="fm-delete-confirm">
                      <span className="fm-delete-confirm-text">
                        <Warning size={14} style={{ display: 'inline', marginRight: '.25rem', verticalAlign: 'middle' }} />
                        ¿Eliminar &quot;{g.concepto}&quot;?
                      </span>
                      <div className="fm-delete-confirm-actions">
                        <button className="fm-btn-cancel-sm" onClick={() => setDeleteId(null)}>
                          Cancelar
                        </button>
                        <button className="fm-btn-danger-sm" onClick={() => handleDelete(g.id)}>
                          Eliminar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="fm-gasto-item">
                      <div className="fm-gasto-info">
                        <p className="fm-gasto-concepto">{g.concepto}</p>
                        <p className="fm-gasto-meta">{g.categoria} · {g.cantidad} × {fmtARS(g.precioUnitario)}</p>
                      </div>
                      <span style={{
                        fontFamily: 'var(--font-montserrat), sans-serif',
                        fontWeight: 700, fontSize: '.9375rem', color: '#b7c4ff', flexShrink: 0,
                      }}>
                        {fmtARS(g.cantidad * g.precioUnitario)}
                      </span>
                      <div className="fm-gasto-actions">
                        <button
                          className="fm-icon-btn"
                          onClick={() => openEdit(g)}
                          title="Editar gasto"
                          aria-label={`Editar ${g.concepto}`}
                        >
                          <PencilSimple size={14} />
                        </button>
                        <button
                          className="fm-icon-btn fm-icon-btn-danger"
                          onClick={() => setDeleteId(g.id)}
                          title="Eliminar gasto"
                          aria-label={`Eliminar ${g.concepto}`}
                        >
                          <Trash size={14} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          <button className="fm-add-gasto-btn" onClick={openAdd}>
            <Plus size={14} weight="bold" />
            Nuevo gasto
          </button>
        </div>
      </div>

      {/* ── Pago ── */}
      <div className="fm-card">
        <div className="fm-card-glow" style={{ background: 'rgba(0,82,255,0.08)' }} aria-hidden="true" />
        <div className="fm-card-inner">
          <h3 className="fm-card-title">
            <span
              className="fm-card-title-icon"
              style={{ background: 'rgba(0,219,233,0.10)', color: '#00dbe9' }}
            >
              <CheckCircle size={18} />
            </span>
            Pago
          </h3>

          <div
            className="fm-pay-status-badge"
            style={{
              background: paySt.bg, borderColor: paySt.border, color: paySt.color,
            }}
          >
            <span className="fm-pay-dot" style={{ background: paySt.color }} />
            {paySt.label}
          </div>

          <div className="fm-pay-field">
            <label className="fm-pay-label" htmlFor="fm-method">Método de pago</label>
            <select
              id="fm-method"
              className="fm-pay-select"
              value={localMethod}
              onChange={e => setLocalMethod(e.target.value)}
              disabled={localPayStatus === 'paid'}
            >
              {Object.entries(PAY_METHODS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>

          <div className="fm-pay-field">
            <label className="fm-pay-label" htmlFor="fm-paid-amount">Monto pagado ($)</label>
            <input
              id="fm-paid-amount"
              className="fm-pay-input"
              type="text"
              inputMode="numeric"
              value={paidAmount}
              onChange={e => {
                setPaidAmountTouched(true)
                setPaidAmount(e.target.value.replace(/[^0-9]/g, ''))
              }}
              disabled={localPayStatus === 'paid'}
            />
          </div>

          <div className="fm-balance-row" style={{ marginBottom: '1.25rem' }}>
            <span className="fm-balance-label">Saldo pendiente</span>
            <span
              className="fm-balance-val"
              style={{ color: computedBalance <= 0 ? '#00dbe9' : '#f59e0b' }}
            >
              {balanceStr}
            </span>
          </div>

          <button
            className="fm-mark-paid-btn"
            onClick={handleMarkPaid}
            disabled={localPayStatus === 'paid' || isSavingPayment}
          >
            {localPayStatus === 'paid' ? (
              <>
                <CheckCircle size={16} weight="fill" />
                Cobrado
              </>
            ) : isSavingPayment ? (
              <TennisBallLoader variant="inline" label="Guardando…" />
            ) : (
              <>
                <CheckCircle size={16} />
                Marcar como pagado
              </>
            )}
          </button>
        </div>
      </div>

      </div>{/* end fm-cards-grid */}

      {/* ── Timeline — full width below the 3 cards ── */}
      <div className="fm-timeline-wrap">
      <div className="fm-timeline-card">
        <h3 className="fm-tl-title">Historial</h3>
        <div className="fm-tl-list">
          {tlEvents.map(ev => (
            <div key={ev.id} className="fm-tl-item">
              <div
                className="fm-tl-dot"
                style={{
                  background: `${ev.color}14`,
                  borderColor: `${ev.color}44`,
                  color: ev.color,
                }}
              >
                {ev.icon === 'receipt' && <Receipt size={11} />}
                {ev.icon === 'clock'   && <Clock   size={11} />}
                {ev.icon === 'check'   && <CheckCircle size={11} weight="fill" />}
              </div>
              <div className="fm-tl-body">
                <p className="fm-tl-label">{ev.label}</p>
                <p className="fm-tl-time" suppressHydrationWarning>{fmtDate(ev.time)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      </div>{/* end fm-timeline-wrap */}
    </>
  )
}
