/**
 * qa-reset.mjs
 *
 * Limpia TODOS los datos de la DB respetando el orden de FK.
 * NO toca auth.users de Supabase — los usuarios registrados siguen existiendo.
 * Los Profiles se eliminan por defecto (se recrean al hacer login).
 *
 * Uso:
 *   node prisma/qa-reset.mjs           → limpia todo (incluyendo profiles)
 *   node prisma/qa-reset.mjs --keep-profiles → preserva los profiles existentes
 */

import { createRequire } from 'module'
import { PrismaClient } from '@prisma/client'

const require = createRequire(import.meta.url)
require('dotenv').config()

const keepProfiles = process.argv.includes('--keep-profiles')

const prisma = new PrismaClient()

async function main() {
  console.log('\n🧹 AJPADELCLUB — Reset de base de datos QA')
  console.log('─'.repeat(45))
  if (keepProfiles) {
    console.log('⚠️  Modo --keep-profiles: los profiles existentes se conservan\n')
  } else {
    console.log('⚠️  Los profiles serán eliminados. Los usuarios de Supabase Auth')
    console.log('    seguirán existiendo y podrán volver a hacer login.\n')
  }

  // 1. BookingExpenses (depende de Booking y Club)
  const expenses = await prisma.bookingExpense.deleteMany({})
  console.log(`  ✓ booking_expenses     — ${expenses.count} filas eliminadas`)

  // 2. CourtBlocks (depende de Court y Profile)
  const blocks = await prisma.courtBlock.deleteMany({})
  console.log(`  ✓ court_blocks         — ${blocks.count} filas eliminadas`)

  // 3. Bookings (depende de Club, Court, Profile)
  const bookings = await prisma.booking.deleteMany({})
  console.log(`  ✓ bookings             — ${bookings.count} filas eliminadas`)

  // 4. CourtSchedules (depende de Court)
  const schedules = await prisma.courtSchedule.deleteMany({})
  console.log(`  ✓ court_schedules      — ${schedules.count} filas eliminadas`)

  // 5. Courts (depende de Club)
  const courts = await prisma.court.deleteMany({})
  console.log(`  ✓ courts               — ${courts.count} filas eliminadas`)

  // 6. Profiles (depende de Club — opcional)
  if (!keepProfiles) {
    const profiles = await prisma.profile.deleteMany({})
    console.log(`  ✓ profiles             — ${profiles.count} filas eliminadas`)
  } else {
    const count = await prisma.profile.count()
    console.log(`  ↷ profiles             — ${count} filas conservadas`)
  }

  // 7. Clubs (raíz — al final)
  const clubs = await prisma.club.deleteMany({})
  console.log(`  ✓ clubs                — ${clubs.count} filas eliminadas`)

  console.log('\n✅ Base de datos limpia y lista para QA.\n')
}

main()
  .then(async () => { await prisma.$disconnect() })
  .catch(async (err) => {
    console.error('\n❌ Error durante el reset:', err.message)
    await prisma.$disconnect()
    process.exit(1)
  })
