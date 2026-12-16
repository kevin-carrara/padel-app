'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { BrandMark } from '@/components/ui/BrandMark'
import { BrandWordmark } from '@/components/ui/BrandWordmark'

const AH = {
  green:       '#004740',
  greenDark:   '#003530',
  sand:        '#EBE9DF',
  cognac:      '#AE552D',
  cognacDark:  '#93451f',
  hickory:     '#34252F',
  hickoryMid:  'rgba(52,37,47,0.55)',
  hickoryBorder: 'rgba(52,37,47,0.15)',
} as const

const LABEL: React.CSSProperties = {
  display: 'block',
  fontFamily: 'var(--font-montserrat),sans-serif',
  fontWeight: 600, fontSize: '0.775rem',
  letterSpacing: '0.04em', textTransform: 'uppercase',
  color: AH.hickoryMid, marginBottom: '0.4rem',
}

const INPUT: React.CSSProperties = {
  display: 'block', width: '100%', boxSizing: 'border-box',
  background: '#FFFFFF', border: `1.5px solid ${AH.hickoryBorder}`,
  borderRadius: '10px', color: AH.hickory,
  fontFamily: 'var(--font-inter),sans-serif',
  fontSize: '0.925rem', padding: '0.625rem 0.875rem',
  outline: 'none', transition: 'border-color 0.15s, box-shadow 0.15s',
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" fill="none">
      <path d="M43.6 20.1h-1.6V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34.1 6.5 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.9z" fill="#FFC107"/>
      <path d="M6.3 14.7l6.6 4.8C14.5 16 19 12 24 12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34.1 6.5 29.3 4 24 4c-7.7 0-14.4 4.4-17.7 10.7z" fill="#FF3D00"/>
      <path d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.1 35.5 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-7.9l-6.5 5C9.5 39.5 16.2 44 24 44z" fill="#4CAF50"/>
      <path d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.2-4.2 5.6l6.2 5.2C36.9 39.1 44 34 44 24c0-1.3-.1-2.7-.4-3.9z" fill="#1976D2"/>
    </svg>
  )
}

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ name: '', email: '', password: '', clubName: '', phone: '' })
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [focused, setFocused] = useState<string | null>(null)

  function set(field: string) {
    return (e: React.ChangeEvent<HTMLInputElement>) => setForm(prev => ({ ...prev, [field]: e.target.value }))
  }

  function inputStyle(name: string): React.CSSProperties {
    return {
      ...INPUT,
      borderColor: focused === name ? AH.green : AH.hickoryBorder,
      boxShadow: focused === name ? `0 0 0 3px rgba(0,71,64,0.1)` : 'none',
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (form.password.length < 8) {
      toast.error('La contraseña debe tener al menos 8 caracteres.')
      return
    }
    setLoading(true)
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    setLoading(false)
    if (!res.ok) {
      if (res.status === 409) {
        toast.error('Ya existe una cuenta con ese email.')
      } else {
        toast.error(data.error ?? 'Error al registrarse.')
      }
    } else {
      router.push('/bienvenido')
    }
  }

  async function handleGoogle() {
    setGoogleLoading(true)
    document.cookie = `intended_role=player; path=/; max-age=300; SameSite=Lax`
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
    if (error) {
      toast.error('No se pudo iniciar con Google.')
      setGoogleLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: AH.sand }}>
      {/* ── LEFT PANEL ── */}
      <div style={{
        display: 'none', flexDirection: 'column', justifyContent: 'space-between',
        width: '44%', position: 'relative', overflow: 'hidden',
        background: AH.green,
      }} className="rg-left">
        {/* net texture */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 1px, transparent 1px, transparent 28px), repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 1px, transparent 1px, transparent 28px)',
        }} />

        <div style={{ position: 'relative', zIndex: 10, padding: '2.5rem' }}>
          <Link href="/" style={{
            textDecoration: 'none',
            display: 'inline-flex', alignItems: 'center', gap: '.625rem',
          }}>
            <BrandMark size={44} color="#FFFFFF" />
            <BrandWordmark size={22} color="#FFFFFF" />
          </Link>
        </div>

        <div style={{ position: 'relative', zIndex: 10, padding: '2.5rem', paddingBottom: '4rem' }}>
          <p style={{
            fontFamily: 'var(--font-montserrat),sans-serif', fontSize: '1.5rem',
            fontWeight: 800, color: '#FFFFFF', lineHeight: 1.3, marginBottom: '1.25rem',
          }}>
            Tu club, tu horario,<br />
            <span style={{ color: AH.cognac }}>tus reglas.</span>
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[
              'Calendario de reservas en tiempo real',
              'Panel de administración completo',
              'Página pública para tus jugadores',
              'Sin contratos ni permanencia',
            ].map(item => (
              <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <div style={{
                  width: '18px', height: '18px', borderRadius: '50%', flexShrink: 0,
                  background: 'rgba(174,85,45,0.25)', border: `1.5px solid ${AH.cognac}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <span style={{ color: AH.cognac, fontSize: '0.6rem', fontWeight: 800 }}>✓</span>
                </div>
                <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.875rem', fontFamily: 'var(--font-inter),sans-serif' }}>
                  {item}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* decorative circle */}
        <div style={{
          position: 'absolute', bottom: 0, right: 0,
          width: '12rem', height: '12rem', borderRadius: '100% 0 0 0',
          background: AH.cognac, opacity: 0.12,
        }} />
      </div>

      {/* ── RIGHT PANEL ── */}
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '3rem 1.5rem', background: AH.sand,
      }}>
        <div style={{ width: '100%', maxWidth: '360px' }}>
          {/* mobile logo */}
          <Link href="/" style={{
            textDecoration: 'none',
            display: 'flex', alignItems: 'center', gap: '.625rem', marginBottom: '2.5rem',
          }} className="rg-mobile-logo">
            <BrandMark size={38} color={AH.green} />
            <BrandWordmark size={18} color={AH.green} />
          </Link>

          <div style={{ marginBottom: '2rem' }}>
            <p style={{
              fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase',
              letterSpacing: '0.14em', color: AH.cognac,
              fontFamily: 'var(--font-montserrat),sans-serif', marginBottom: '0.4rem',
            }}>
              Registro de club
            </p>
            <h1 style={{
              fontFamily: 'var(--font-montserrat),sans-serif', fontSize: '1.875rem',
              fontWeight: 800, color: AH.hickory, letterSpacing: '-0.02em', marginBottom: '0.25rem',
            }}>
              Registrá tu club
            </h1>
            <p style={{ color: AH.hickoryMid, fontSize: '0.875rem', fontFamily: 'var(--font-inter),sans-serif' }}>
              Completá el formulario y te contactamos para activar tu cuenta.
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[
              { field: 'name',     label: 'Tu nombre',           type: 'text',     placeholder: 'Juan García' },
              { field: 'clubName', label: 'Nombre del club',     type: 'text',     placeholder: 'Club Monte Cristo' },
              { field: 'phone',    label: 'Teléfono de contacto',type: 'tel',      placeholder: '+54 9 351 000 0000' },
              { field: 'email',    label: 'Email',               type: 'email',    placeholder: 'tu@email.com' },
              { field: 'password', label: 'Contraseña',          type: 'password', placeholder: 'Mínimo 8 caracteres' },
            ].map(({ field, label, type, placeholder }) => (
              <div key={field} style={{ display: 'flex', flexDirection: 'column' }}>
                <label style={LABEL}>{label}</label>
                <input
                  type={type}
                  placeholder={placeholder}
                  value={form[field as keyof typeof form]}
                  onChange={set(field)}
                  required={field !== 'phone'}
                  autoFocus={field === 'name'}
                  style={inputStyle(field)}
                  onFocus={() => setFocused(field)}
                  onBlur={() => setFocused(null)}
                />
              </div>
            ))}

            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: '0.25rem',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                gap: '0.5rem', width: '100%',
                background: loading ? 'rgba(174,85,45,0.55)' : AH.cognac, color: '#FFFFFF',
                fontFamily: 'var(--font-montserrat),sans-serif', fontWeight: 600,
                fontSize: '0.925rem', padding: '0.75rem 1.375rem',
                borderRadius: '9999px', border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'background 0.15s, transform 0.15s, box-shadow 0.15s',
              }}
              onMouseEnter={e => { if (!loading) { e.currentTarget.style.background = AH.cognacDark; e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(174,85,45,0.3)' } }}
              onMouseLeave={e => { e.currentTarget.style.background = loading ? 'rgba(174,85,45,0.55)' : AH.cognac; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}
            >
              {loading ? 'Creando cuenta…' : 'Solicitar acceso'}
            </button>
          </form>

          {/* Google divider */}
          <div style={{ marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <div style={{ flex: 1, height: '1px', background: AH.hickoryBorder }} />
              <span style={{ fontSize: '0.7rem', color: 'rgba(52,37,47,0.4)', fontFamily: 'var(--font-inter),sans-serif' }}>
                ¿Sos jugador?
              </span>
              <div style={{ flex: 1, height: '1px', background: AH.hickoryBorder }} />
            </div>
            <button
              type="button"
              onClick={handleGoogle}
              disabled={googleLoading}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                gap: '0.625rem', padding: '0.65rem 1rem', borderRadius: '8px',
                border: `1.5px solid ${AH.hickoryBorder}`, background: '#FFFFFF',
                color: AH.hickory, fontSize: '0.9rem', fontWeight: 600,
                fontFamily: 'var(--font-inter),sans-serif',
                cursor: googleLoading ? 'not-allowed' : 'pointer',
                opacity: googleLoading ? 0.7 : 1, transition: 'border-color 0.15s',
              }}
              onMouseEnter={e => { if (!googleLoading) e.currentTarget.style.borderColor = 'rgba(52,37,47,0.4)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = AH.hickoryBorder }}
            >
              <GoogleIcon />
              {googleLoading ? 'Redirigiendo…' : 'Registrarme con Google'}
            </button>
          </div>

          <p style={{
            textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem',
            color: AH.hickoryMid, fontFamily: 'var(--font-inter),sans-serif',
          }}>
            ¿Ya tenés cuenta?{' '}
            <Link href="/login" style={{ color: AH.cognac, fontWeight: 600, textDecoration: 'none' }}>
              Ingresá
            </Link>
          </p>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media (min-width: 1024px) {
          .rg-left { display: flex !important; }
          .rg-mobile-logo { display: none !important; }
        }
      `}} />
    </div>
  )
}
