import { TennisBallLoader } from '@/components/ui/TennisBallLoader'

export default function JugadorLoading() {
  return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <TennisBallLoader label="Cargando…" />
    </div>
  )
}
