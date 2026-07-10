import { redirect } from 'next/navigation'

// Canonical player profile is at /profile (Player Terminal design)
export default function PerfilRedirectPage() {
  redirect('/profile')
}
