import { TennisBallLoader } from '@/components/ui/TennisBallLoader'

export default function ClubesLoading() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--lv-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <TennisBallLoader label="Buscando clubes…" />
    </div>
  )
}
