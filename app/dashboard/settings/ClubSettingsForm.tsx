'use client'

import { useRef, useState } from 'react'
import { toast } from 'sonner'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  Wine, Drop, DropSimple, Television, Car, WifiHigh,
  Key, Storefront, Student, Lamp, Door, MapPin, Image as ImageIcon, Info,
} from '@phosphor-icons/react'
import type { ComponentType } from 'react'

type PhosphorIcon = ComponentType<{ size?: number; weight?: string; color?: string }>

const AMENITY_OPTIONS: { key: string; label: string; Icon: PhosphorIcon }[] = [
  { key: 'bar',          label: 'Bar / Cantina',        Icon: Wine as PhosphorIcon },
  { key: 'showers',      label: 'Duchas',               Icon: Drop as PhosphorIcon },
  { key: 'vestuarios',   label: 'Vestuarios',           Icon: Door as PhosphorIcon },
  { key: 'tv',           label: 'TV / Pantallas',       Icon: Television as PhosphorIcon },
  { key: 'free_water',   label: 'Agua gratis',          Icon: DropSimple as PhosphorIcon },
  { key: 'parking',      label: 'Estacionamiento',      Icon: Car as PhosphorIcon },
  { key: 'wifi',         label: 'Wi-Fi',                Icon: WifiHigh as PhosphorIcon },
  { key: 'locker_room',  label: 'Casilleros',           Icon: Key as PhosphorIcon },
  { key: 'pro_shop',     label: 'Tienda de equipos',    Icon: Storefront as PhosphorIcon },
  { key: 'coaching',     label: 'Clases / Coaching',    Icon: Student as PhosphorIcon },
  { key: 'lighting',     label: 'Iluminación nocturna', Icon: Lamp as PhosphorIcon },
]

type AmenityKey = string

interface Club {
  id: string
  name: string
  slug: string
  address: string | null
  phone: string | null
  description: string | null
  coverUrl: string | null
  amenities: string[]
  subscriptionStatus: string
}

/** Comprime una imagen usando Canvas: max 1200px de ancho, calidad 0.82 JPEG */
function compressImage(file: File, maxWidth = 1200, quality = 0.82): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      const scale = Math.min(1, maxWidth / img.width)
      const w = Math.round(img.width * scale)
      const h = Math.round(img.height * scale)
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0, w, h)
      canvas.toBlob(
        blob => blob ? resolve(blob) : reject(new Error('toBlob failed')),
        'image/jpeg',
        quality,
      )
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('load failed')) }
    img.src = url
  })
}

const ciCss = `
  /* ── ClubInfoPanel · Luminous Velocity ── */
  .ci-card {
    background: rgba(18,33,49,0.40);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(0,219,233,0.10);
    border-top: 1px solid rgba(0,219,233,0.22);
    border-left: 1px solid rgba(0,219,233,0.18);
    border-radius: 1.5rem;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .ci-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1.375rem 1.5rem 1.25rem;
    border-bottom: 1px solid rgba(255,255,255,0.05);
    gap: .75rem;
  }
  .ci-title-row {
    display: flex;
    align-items: center;
    gap: .625rem;
  }
  .ci-title-icon {
    width: 30px; height: 30px; border-radius: 8px; flex-shrink: 0;
    background: rgba(0,219,233,0.12);
    border: 1px solid rgba(0,219,233,0.22);
    display: flex; align-items: center; justify-content: center;
    color: #00dbe9;
  }
  .ci-title {
    font-family: var(--font-montserrat), sans-serif;
    font-weight: 700; font-size: .9375rem;
    color: #d4e4fa; margin: 0;
  }
  .ci-edit-all {
    display: inline-flex; align-items: center; gap: 4px;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5rem; font-weight: 700; letter-spacing: .14em;
    text-transform: uppercase; color: rgba(0,219,233,0.70);
    border: 1px solid rgba(0,219,233,0.22); border-radius: 999px;
    background: rgba(0,219,233,0.06); padding: 3px 10px;
    cursor: default; white-space: nowrap;
  }

  .ci-body {
    padding: 1.5rem;
    display: flex; flex-direction: column; gap: 1.125rem;
    flex: 1;
  }
  .ci-field-label {
    display: block;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5625rem; font-weight: 700; letter-spacing: .14em;
    text-transform: uppercase; color: rgba(195,197,217,0.45);
    margin-bottom: .375rem;
  }
  .ci-input {
    width: 100%; box-sizing: border-box;
    padding: .625rem 1rem;
    background: rgba(39,54,71,0.30);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: .75rem;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .875rem; color: #d4e4fa; outline: none;
    transition: border-color .2s, box-shadow .2s;
  }
  .ci-input::placeholder { color: rgba(195,197,217,0.22); }
  .ci-input:focus {
    border-color: rgba(0,219,233,0.45);
    box-shadow: 0 0 0 3px rgba(0,219,233,0.09);
  }
  .ci-input-wrap { position: relative; }
  .ci-input-wrap .ci-input { padding-right: 2.5rem; }
  .ci-input-icon {
    position: absolute; right: .875rem; top: 50%;
    transform: translateY(-50%);
    color: rgba(0,219,233,0.35); pointer-events: none;
  }
  .ci-textarea { resize: vertical; min-height: 76px; }
  .ci-char-count {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .625rem; color: rgba(195,197,217,0.28);
    text-align: right; margin-top: .25rem;
  }

  .ci-sep {
    border: none; border-top: 1px solid rgba(255,255,255,0.055); margin: .125rem 0;
  }
  .ci-section-label {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5625rem; font-weight: 700; letter-spacing: .14em;
    text-transform: uppercase; color: rgba(195,197,217,0.30);
    margin: 0 0 .75rem;
  }

  /* Cover photo */
  .ci-cover-preview {
    position: relative; width: 100%; height: 90px;
    border-radius: .875rem; overflow: hidden;
    border: 1px solid rgba(0,219,233,0.15);
  }
  .ci-cover-remove {
    position: absolute; top: .4rem; right: .4rem;
    background: rgba(5,20,36,0.80); color: rgba(195,197,217,0.65);
    border: 1px solid rgba(255,255,255,0.12); border-radius: 6px;
    padding: 2px 8px; font-size: .5625rem; font-weight: 700;
    font-family: var(--font-montserrat), sans-serif;
    cursor: pointer; transition: background .15s;
  }
  .ci-cover-remove:hover { background: rgba(5,20,36,0.95); color: #d4e4fa; }
  .ci-cover-zone {
    width: 100%; height: 90px; border-radius: .875rem;
    background: rgba(39,54,71,0.15);
    border: 1.5px dashed rgba(0,219,233,0.18);
    display: flex; flex-direction: column;
    align-items: center; justify-content: center; gap: .3rem;
    cursor: pointer;
    transition: border-color .15s, background .15s;
  }
  .ci-cover-zone:hover {
    border-color: rgba(0,219,233,0.38); background: rgba(0,219,233,0.04);
  }
  .ci-cover-zone-text {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; font-weight: 600;
    color: rgba(195,197,217,0.45); margin: 0;
  }
  .ci-cover-zone-sub {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5625rem; color: rgba(195,197,217,0.22); margin: 0;
  }
  .ci-url-error {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6875rem; color: #ff6b6b; margin-top: .3rem;
  }

  /* Amenities */
  .ci-amenities-grid {
    display: grid; grid-template-columns: 1fr 1fr; gap: .3125rem;
  }
  .ci-amenity {
    display: flex; align-items: center; gap: .4375rem;
    padding: .4375rem .625rem; border-radius: .5rem;
    border: 1px solid rgba(255,255,255,0.06);
    background: rgba(39,54,71,0.12);
    cursor: pointer; transition: all .15s;
    text-align: left;
  }
  .ci-amenity:hover {
    background: rgba(39,54,71,0.28); border-color: rgba(255,255,255,0.10);
  }
  .ci-amenity-on {
    border-color: rgba(0,219,233,0.28); background: rgba(0,219,233,0.07);
  }
  .ci-amenity-on:hover { background: rgba(0,219,233,0.12); }
  .ci-amenity-text {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6875rem; color: rgba(195,197,217,0.40); line-height: 1.2;
    flex: 1;
  }
  .ci-amenity-on .ci-amenity-text { color: #00dbe9; }
  .ci-amenity-check {
    font-size: .5625rem; font-weight: 900; color: #00dbe9; flex-shrink: 0;
  }

  /* Map placeholder */
  .ci-map {
    height: 72px; border-radius: .875rem;
    background: linear-gradient(135deg, rgba(0,52,120,0.45) 0%, rgba(5,20,36,0.88) 100%);
    border: 1px solid rgba(0,219,233,0.12);
    position: relative; overflow: hidden;
    display: flex; align-items: flex-end;
    padding: .625rem .875rem;
  }
  .ci-map::before {
    content: '';
    position: absolute; inset: 0;
    background-image:
      linear-gradient(rgba(0,219,233,0.035) 1px, transparent 1px),
      linear-gradient(90deg, rgba(0,219,233,0.035) 1px, transparent 1px);
    background-size: 22px 22px;
  }
  .ci-map-label {
    position: relative;
    display: flex; align-items: center; gap: .4375rem;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6875rem; color: rgba(195,197,217,0.55);
    min-width: 0;
  }
  .ci-map-label span:last-child {
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .ci-map-dot {
    width: 6px; height: 6px; border-radius: 999px;
    background: #00dbe9; box-shadow: 0 0 8px rgba(0,219,233,0.65);
    flex-shrink: 0;
  }

  /* Footer */
  .ci-footer {
    padding: 1.125rem 1.5rem;
    border-top: 1px solid rgba(255,255,255,0.05);
    display: flex; align-items: center; gap: 1rem; flex-wrap: wrap;
  }
  .ci-save-btn {
    display: inline-flex; align-items: center; gap: .5rem;
    padding: .625rem 1.375rem; border-radius: .75rem; border: none;
    cursor: pointer;
    font-family: var(--font-montserrat), sans-serif;
    font-weight: 700; font-size: .875rem; color: #051424;
    background: linear-gradient(135deg, #00dbe9 0%, #0052ff 100%);
    box-shadow: 0 4px 18px rgba(0,219,233,0.28);
    transition: opacity .2s, box-shadow .2s;
  }
  .ci-save-btn:hover:not(:disabled) {
    opacity: .90; box-shadow: 0 4px 26px rgba(0,219,233,0.42);
  }
  .ci-save-btn:disabled { opacity: .50; cursor: not-allowed; }
  .ci-pub-link {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .8125rem; font-weight: 600;
    color: rgba(183,196,255,0.40); text-decoration: none;
    transition: color .15s;
  }
  .ci-pub-link:hover { color: #b7c4ff; }
`

export default function ClubSettingsForm({ club }: { club: Club }) {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [form, setForm] = useState({
    name: club.name,
    address: club.address ?? '',
    phone: club.phone ?? '',
    description: club.description ?? '',
    coverUrl: club.coverUrl ?? '',
    amenities: club.amenities as AmenityKey[],
  })
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [previewError, setPreviewError] = useState(false)
  const [uploadedFromFile, setUploadedFromFile] = useState(false)

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    const MAX_MB = 10
    if (file.size > MAX_MB * 1024 * 1024) {
      toast.error(`La imagen no puede superar ${MAX_MB}MB.`)
      return
    }

    setUploading(true)
    try {
      const compressed = await compressImage(file)
      const originalKB = Math.round(file.size / 1024)
      const compressedKB = Math.round(compressed.size / 1024)

      const supabase = createClient()
      const path = `clubs/${club.id}/cover-${Date.now()}.jpg`

      const { error } = await supabase.storage
        .from('padel-app')
        .upload(path, compressed, { upsert: true, contentType: 'image/jpeg' })

      if (error) {
        toast.error('Error al subir la imagen: ' + error.message)
        return
      }

      const { data } = supabase.storage.from('padel-app').getPublicUrl(path)
      setForm(p => ({ ...p, coverUrl: data.publicUrl }))
      setUploadedFromFile(true)
      setPreviewError(false)
      toast.success(`Imagen lista · ${originalKB}KB → ${compressedKB}KB. Guardá los cambios.`)
    } catch {
      toast.error('Error inesperado al subir la imagen.')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  function toggleAmenity(key: AmenityKey) {
    setForm(prev => ({
      ...prev,
      amenities: prev.amenities.includes(key)
        ? prev.amenities.filter(a => a !== key)
        : [...prev.amenities, key],
    }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/clubs/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const data = await res.json()
        const errMsg = typeof data.error === 'string'
          ? data.error
          : Object.values(data.error as Record<string, string[]>).flat().join(', ')
        toast.error(errMsg || 'Error al guardar.')
      } else {
        toast.success('¡Cambios guardados correctamente!')
        router.push('/dashboard')
      }
    } catch {
      toast.error('Error de conexión.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: ciCss }} />
      <form onSubmit={handleSubmit} className="ci-card">

        {/* Header */}
        <div className="ci-header">
          <div className="ci-title-row">
            <div className="ci-title-icon">
              <Info size={15} weight="bold" />
            </div>
            <h2 className="ci-title">Información</h2>
          </div>
          <span className="ci-edit-all">EDITAR TODO</span>
        </div>

        {/* Body */}
        <div className="ci-body">

          {/* Nombre */}
          <div>
            <label className="ci-field-label">Nombre del club</label>
            <input
              type="text"
              className="ci-input"
              placeholder="Mi Club de Padel"
              value={form.name}
              onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              required
            />
          </div>

          {/* Dirección */}
          <div>
            <label className="ci-field-label">Dirección física</label>
            <div className="ci-input-wrap">
              <input
                type="text"
                className="ci-input"
                placeholder="Av. Ejemplo 1234, Ciudad"
                value={form.address}
                onChange={e => setForm(p => ({ ...p, address: e.target.value }))}
              />
              <MapPin size={16} className="ci-input-icon" />
            </div>
          </div>

          {/* Teléfono */}
          <div>
            <label className="ci-field-label">Teléfono</label>
            <input
              type="tel"
              className="ci-input"
              placeholder="+54 9 351 000 0000"
              value={form.phone}
              onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
            />
          </div>

          {/* Descripción */}
          <div>
            <label className="ci-field-label">Descripción</label>
            <textarea
              className="ci-input ci-textarea"
              placeholder="Contale a los jugadores qué tiene de especial tu club…"
              value={form.description}
              onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
              maxLength={500}
            />
            <p className="ci-char-count">{form.description.length}/500</p>
          </div>

          <hr className="ci-sep" />

          {/* Cover photo */}
          <div>
            <p className="ci-section-label">Imagen de portada</p>
            {form.coverUrl && !previewError ? (
              <div className="ci-cover-preview">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={form.coverUrl}
                  alt="Portada"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={() => setPreviewError(true)}
                />
                <button
                  type="button"
                  className="ci-cover-remove"
                  onClick={() => { setForm(p => ({ ...p, coverUrl: '' })); setPreviewError(false); setUploadedFromFile(false) }}
                >
                  ✕ Quitar
                </button>
              </div>
            ) : (
              <div
                className="ci-cover-zone"
                onClick={() => fileInputRef.current?.click()}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(0,219,233,0.40)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(0,219,233,0.18)')}
              >
                <ImageIcon size={22} weight="thin" color="rgba(0,219,233,0.35)" />
                <p className="ci-cover-zone-text">{uploading ? 'Subiendo…' : 'Subir foto'}</p>
                <p className="ci-cover-zone-sub">JPG, PNG, WEBP · máx. 10MB</p>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              style={{ display: 'none' }}
              onChange={handleFileChange}
              disabled={uploading}
            />

            {!uploadedFromFile && (
              <div style={{ marginTop: '.625rem' }}>
                <label className="ci-field-label">O pegá una URL</label>
                <input
                  type="url"
                  className="ci-input"
                  placeholder="https://images.unsplash.com/…"
                  value={form.coverUrl}
                  onChange={e => { setForm(p => ({ ...p, coverUrl: e.target.value })); setPreviewError(false) }}
                />
                {previewError && form.coverUrl && (
                  <p className="ci-url-error">No se pudo cargar la imagen. Verificá la URL.</p>
                )}
              </div>
            )}
          </div>

          <hr className="ci-sep" />

          {/* Amenities */}
          <div>
            <p className="ci-section-label">Servicios e instalaciones</p>
            <div className="ci-amenities-grid">
              {AMENITY_OPTIONS.map(({ key, label, Icon: AIcon }) => {
                const on = form.amenities.includes(key)
                return (
                  <button
                    key={key}
                    type="button"
                    className={`ci-amenity${on ? ' ci-amenity-on' : ''}`}
                    onClick={() => toggleAmenity(key)}
                  >
                    <AIcon
                      size={13}
                      weight={on ? 'fill' : 'regular'}
                      color={on ? '#00dbe9' : 'rgba(195,197,217,0.35)'}
                    />
                    <span className="ci-amenity-text">{label}</span>
                    {on && <span className="ci-amenity-check">✓</span>}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Map placeholder */}
          <div className="ci-map">
            <div className="ci-map-label">
              <span className="ci-map-dot" />
              <span>{form.address || 'Dirección no configurada'}</span>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="ci-footer">
          <button type="submit" className="ci-save-btn" disabled={loading || uploading}>
            {loading ? 'Guardando…' : 'Guardar cambios'}
          </button>
          <Link
            href={`/${club.slug}/book`}
            target="_blank"
            className="ci-pub-link"
          >
            Ver página pública →
          </Link>
        </div>

      </form>
    </>
  )
}
