'use client'

import { useState } from 'react'
import Image from 'next/image'
import {
  PencilSimple, Check, X, TennisBall, User, ShieldCheck,
  CalendarBlank, Phone, EnvelopeSimple, Warning,
} from '@phosphor-icons/react'
import { CourtPositionView } from '@/components/features/player/CourtPositionView'

const COURT_POSITION_OPTIONS = [
  { value: 'drive', label: 'Drive', sublabel: 'lado derecho', side: 'right' },
  { value: 'reves', label: 'Revés', sublabel: 'lado izquierdo', side: 'left' },
  { value: 'ambas', label: 'Ambas', sublabel: 'los dos lados', side: 'both' },
] as const

const PLAYER_LEVEL_OPTIONS = [
  { value: 'avanzado', label: 'Avanzado' },
  { value: 'cuarta', label: '4ta' },
  { value: 'quinta', label: '5ta' },
  { value: 'sexta', label: '6ta' },
  { value: 'septima', label: '7ma' },
  { value: 'octava', label: '8va' },
] as const

const LEVEL_DISPLAY: Record<string, string> = {
  avanzado: 'Avanzado',
  cuarta: '4ta Categoría',
  quinta: '5ta Categoría',
  sexta: '6ta Categoría',
  septima: '7ma Categoría',
  octava: '8va Categoría',
}

export type ProfileClientData = {
  fullName: string | null
  nickname: string | null
  phone: string | null
  avatarUrl: string | null
  courtPosition: string | null
  playerLevel: string | null
  createdAt: string // ISO string
}

type Props = {
  profile: ProfileClientData
  email: string | undefined
}

export function ProfileClient({ profile, email }: Props) {
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({
    fullName: profile.fullName ?? '',
    nickname: profile.nickname ?? '',
    phone: profile.phone ?? '',
    courtPosition: profile.courtPosition ?? '',
    playerLevel: profile.playerLevel ?? '',
  })

  const displayName = profile.fullName ?? profile.nickname ?? 'Jugador'
  const initials = displayName
    .split(' ')
    .slice(0, 2)
    .map((w: string) => w[0] ?? '')
    .join('')
    .toUpperCase()
  const memberYear = new Date(profile.createdAt).getFullYear()

  const courtLabel = COURT_POSITION_OPTIONS.find(o => o.value === form.courtPosition)?.label
  const levelLabel = form.playerLevel ? LEVEL_DISPLAY[form.playerLevel] : null

  function handleCancel() {
    setForm({
      fullName: profile.fullName ?? '',
      nickname: profile.nickname ?? '',
      phone: profile.phone ?? '',
      courtPosition: profile.courtPosition ?? '',
      playerLevel: profile.playerLevel ?? '',
    })
    setEditing(false)
  }

  function handleSave() {
    // TODO: conectar con API endpoint de actualización de perfil
    // Ejemplo: await fetch('/api/player/profile', {
    //   method: 'PATCH',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(form),
    // })
    setEditing(false)
  }

  return (
    <div className="pp-layout">

      {/* ── COLUMNA PRINCIPAL ── */}
      <div className="pp-col">

        {/* Profile Hero Card */}
        <div className="pp-card pp-hero">
          {/* Avatar */}
          <div className="pp-avatar-xl" aria-label={`Avatar de ${displayName}`}>
            {profile.avatarUrl ? (
              <Image
                src={profile.avatarUrl}
                alt={displayName}
                referrerPolicy="no-referrer"
                width={140}
                height={140}
                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '9999px' }}
              />
            ) : (
              initials
                ? <span>{initials}</span>
                : <User size={52} aria-hidden="true" />
            )}
          </div>

          {/* Hero info + actions */}
          <div className="pp-hero-info">
            <h1 className="pp-hero-name">{displayName}</h1>
            <div className="pp-hero-badges">
              <span className="pp-badge-teal">Elite Member</span>
              {levelLabel && <span className="pp-badge-outline">{levelLabel}</span>}
            </div>
            <p className="pp-hero-meta">
              <CalendarBlank size={13} style={{ display: 'inline', marginRight: '.25rem', verticalAlign: 'middle' }} aria-hidden="true" />
              Jugador desde {memberYear}
            </p>

            {!editing && (
              <div className="pp-hero-actions">
                <button onClick={() => setEditing(true)} className="pp-btn-outline" type="button">
                  <PencilSimple size={15} aria-hidden="true" />
                  <span>Editar perfil</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Personal Information Card */}
        <div className="pp-card">
          <div className="pp-card-header">
            <h2 className="pp-card-title">
              <User size={18} aria-hidden="true" />
              Información personal
            </h2>
          </div>

          <div className="pp-field-grid">
            {/* Full name */}
            <div className="pp-field">
              <label className="pp-label" htmlFor="pp-fullName">Nombre completo</label>
              {editing ? (
                <input
                  id="pp-fullName"
                  className="pp-input"
                  value={form.fullName}
                  onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))}
                  placeholder="Tu nombre y apellido"
                  autoComplete="name"
                />
              ) : (
                <p className="pp-value">{profile.fullName ?? <span className="pp-value-empty">No configurado</span>}</p>
              )}
            </div>

            {/* Nickname */}
            <div className="pp-field">
              <label className="pp-label" htmlFor="pp-nickname">Apodo de jugador</label>
              {editing ? (
                <input
                  id="pp-nickname"
                  className="pp-input"
                  value={form.nickname}
                  onChange={e => setForm(f => ({ ...f, nickname: e.target.value }))}
                  placeholder="Cómo te conocen en la cancha"
                  autoComplete="nickname"
                />
              ) : (
                <p className="pp-value">{profile.nickname ?? <span className="pp-value-empty">No configurado</span>}</p>
              )}
            </div>

            {/* Email — read only */}
            <div className="pp-field">
              <div className="pp-label" id="pp-email-label">
                <EnvelopeSimple size={11} style={{ display: 'inline', marginRight: '.25rem', verticalAlign: 'middle' }} aria-hidden="true" />
                Email
              </div>
              <p className="pp-value pp-value-readonly" aria-labelledby="pp-email-label" aria-describedby="pp-email-note">
                {email ?? '—'}
              </p>
              <p id="pp-email-note" className="pp-field-note">El email no se puede modificar aquí.</p>
            </div>

            {/* Phone */}
            <div className="pp-field">
              <label className="pp-label" htmlFor="pp-phone">
                <Phone size={11} style={{ display: 'inline', marginRight: '.25rem', verticalAlign: 'middle' }} aria-hidden="true" />
                Teléfono
              </label>
              {editing ? (
                <input
                  id="pp-phone"
                  className="pp-input"
                  type="tel"
                  value={form.phone}
                  onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                  placeholder="+54 9 11 0000-0000"
                  autoComplete="tel"
                />
              ) : (
                <p className="pp-value">{profile.phone ?? <span className="pp-value-empty">No configurado</span>}</p>
              )}
            </div>
          </div>
        </div>

        {/* Padel Preferences Card */}
        <div className="pp-card">
          <div className="pp-card-header">
            <h2 className="pp-card-title">
              <TennisBall size={18} aria-hidden="true" />
              Preferencias de juego
            </h2>
          </div>

          {/* Court position */}
          <div className="pp-field" style={{ marginBottom: '2.5rem' }}>
            <p className="pp-label" id="pp-position-label">Posición en cancha</p>
            {editing ? (
              <div className="pp-court-grid" role="group" aria-labelledby="pp-position-label">
                {COURT_POSITION_OPTIONS.map(opt => {
                  const active = form.courtPosition === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm(f => ({ ...f, courtPosition: opt.value }))}
                      className={`pp-court-btn${active ? ' pp-court-active' : ''}`}
                      aria-pressed={active}
                    >
                      <CourtPositionView side={opt.side} active={active} />
                      <span className="pp-court-label">{opt.label}</span>
                      <span className="pp-court-sublabel">{opt.sublabel}</span>
                    </button>
                  )
                })}
              </div>
            ) : (
              <div>
                {courtLabel
                  ? <span className="pp-badge-blue">{courtLabel}</span>
                  : <span className="pp-value-empty">No configurado</span>
                }
              </div>
            )}
          </div>

          {/* Player level */}
          <div className="pp-field">
            <p className="pp-label" id="pp-level-label">Categoría</p>
            {editing ? (
              <div className="pp-level-grid" role="group" aria-labelledby="pp-level-label">
                {PLAYER_LEVEL_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, playerLevel: opt.value }))}
                    className={`pp-level-pill${form.playerLevel === opt.value ? ' pp-level-active' : ''}`}
                    aria-pressed={form.playerLevel === opt.value}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            ) : (
              <div>
                {levelLabel
                  ? <span className="pp-badge-blue">{levelLabel}</span>
                  : <span className="pp-value-empty">No configurada</span>
                }
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── COLUMNA LATERAL ── */}
      <div className="pp-col">

        {/* Account Summary */}
        <div className="pp-card">
          <div className="pp-card-header">
            <h2 className="pp-card-title" style={{ fontSize: '1.25rem' }}>Mi cuenta</h2>
          </div>
          <div className="pp-stat-row">
            <span className="pp-stat-label">Miembro desde</span>
            <span className="pp-stat-value">{memberYear}</span>
          </div>
          <div className="pp-stat-row">
            <span className="pp-stat-label">Plan</span>
            <span className="pp-badge-teal" style={{ fontSize: '.5625rem' }}>Elite Member</span>
          </div>
          <div className="pp-stat-row" style={{ borderBottom: 'none' }}>
            <span className="pp-stat-label">Estado</span>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: '.25rem',
              fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
              fontSize: '.6875rem', fontWeight: 600, color: '#00dbe9',
            }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '9999px', background: '#00dbe9', display: 'inline-block' }} aria-hidden="true" />
              Activo
            </span>
          </div>
          <div className="pp-divider" />
          <div style={{ marginBottom: '.75rem', display: 'flex', alignItems: 'center', gap: '.5rem' }}>
            <ShieldCheck size={15} color="#00dbe9" aria-hidden="true" />
            <span style={{
              fontFamily: 'var(--font-geist-sans), var(--font-inter), sans-serif',
              fontSize: '.6875rem', fontWeight: 600, letterSpacing: '.1em',
              textTransform: 'uppercase', color: '#c3c5d9',
            }}>Seguridad</span>
          </div>
          <button
            className="pp-todo-btn"
            disabled
            aria-label="Cambiar contraseña — próximamente"
          >
            Cambiar contraseña
          </button>
        </div>

        {/* Notifications — Coming Soon */}
        <div className="pp-card pp-card-dimmed" aria-label="Notificaciones — próximamente">
          <div className="pp-card-header">
            <h2 className="pp-card-title" style={{ fontSize: '1.125rem' }}>Notificaciones</h2>
            <span className="pp-badge-outline" style={{ fontSize: '.5rem', letterSpacing: '.12em' }}>Próximamente</span>
          </div>
          <p style={{
            fontFamily: 'var(--font-inter), sans-serif',
            fontSize: '.875rem', color: '#c3c5d9', lineHeight: 1.6,
          }}>
            Configurá alertas de reservas, cancelaciones y torneos disponibles.
          </p>
        </div>

        {/* Danger Zone */}
        <div className="pp-card pp-card-danger" role="region" aria-label="Zona de riesgo">
          <div className="pp-card-header">
            <h2 className="pp-card-title" style={{ fontSize: '1.125rem', color: '#ff6b6b' }}>
              <Warning size={18} color="#ff6b6b" aria-hidden="true" />
              Zona de riesgo
            </h2>
          </div>
          <p style={{
            fontFamily: 'var(--font-inter), sans-serif',
            fontSize: '.875rem', color: '#c3c5d9', lineHeight: 1.6, marginBottom: '1.5rem',
          }}>
            Elimina permanentemente tu cuenta y todos tus datos asociados. Esta acción es irreversible.
          </p>
          <button
            className="pp-danger-btn"
            disabled
            aria-label="Eliminar cuenta — contactar soporte"
          >
            Eliminar mi cuenta
          </button>
        </div>
      </div>

      {editing && (
        <div className="pp-save-bar" role="group" aria-label="Guardar cambios de perfil">
          <div className="pp-save-bar-inner">
            <span className="pp-save-bar-label">Estás editando tu perfil</span>
            <div className="pp-save-bar-actions">
              <button onClick={handleCancel} className="pp-btn-ghost" type="button">
                <X size={15} aria-hidden="true" />
                <span>Cancelar</span>
              </button>
              <button onClick={handleSave} className="pp-btn-primary" type="button">
                <Check size={15} aria-hidden="true" />
                <span>Guardar cambios</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
