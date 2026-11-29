import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/db/prisma'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

// Reutiliza el mismo flujo de reserva público (selección de cancha + horario semanal)
// en vez de un formulario aparte, para que la carga manual del admin/encargado
// quede exactamente igual a la que ve un jugador — solo cambia quién la creó.
export default async function NewBookingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const profile = await prisma.profile.findUnique({
    where: { id: user.id },
    select: { clubId: true, club: { select: { slug: true } } },
  })
  if (!profile?.clubId || !profile.club) redirect('/dashboard')

  redirect(`/${profile.club.slug}/book`)
}
