import { TennisBallLoader } from '@/components/ui/TennisBallLoader'

export default function DashboardLoading() {
  return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <TennisBallLoader label="Cargando dashboard…" />
    </div>
  )
}
