/**
 * qa-seed.mjs
 *
 * Carga el dataset completo de QA según el plan QA_PLAN_AJPADELCLUB.md.
 *
 * Dataset:
 *   - 3 clubes: Palermo (trial), Belgrano (active), Caballito (suspended)
 *   - 6 canchas con distintos estados y superficies
 *   - Horarios configurados por día de semana
 *   - 1 bloqueo de cancha futuro
 *   - 7 reservas en distintos estados (confirmada, parcial, pagada, cancelada, completada)
 *   - 1 expense (extra/bebida) en una reserva pasada
 *
 * Usuarios / Profiles:
 *   Los profiles están vinculados a Supabase Auth y NO se pueden crear aquí.
 *   Instrucciones al final del script (buscar: PASO 2 — USUARIOS).
 *
 * Uso:
    "airun.globalSettings": {
 *
 * Recomendado correr reset primero:
 *   node prisma/qa-reset.mjs && node prisma/qa-seed.mjs
 */

import { createRequire } from 'module'
import { PrismaClient } from '@prisma/client'

const require = createRequire(import.meta.url)
require('dotenv').config()

const prisma = new PrismaClient()

// ─── Helpers de fecha ────────────────────────────────────────────────────────

/**
 * Crea un Date en zona ART (UTC-3) relativo a hoy.
 * @param {number} daysOffset  días desde hoy (negativo = pasado)
 * @param {number} hour        hora en ART
 * @param {number} minute      minuto
 */
function artDate(daysOffset, hour, minute = 0) {
  const base = new Date()
  // Obtener "hoy" como fecha local ART sin componente horario
  const artNow = new Date(base.toLocaleString('en-US', { timeZone: 'America/Argentina/Cordoba' }))
  artNow.setDate(artNow.getDate() + daysOffset)
  artNow.setHours(hour, minute, 0, 0)
  // artNow es en tiempo local del servidor. Forzar offset ART (-03:00):
  // Construir el string ISO con offset fijo para que Prisma lo almacene como UTC correcto.
  const yy = artNow.getFullYear()
  const mm = String(artNow.getMonth() + 1).padStart(2, '0')
  const dd = String(artNow.getDate()).padStart(2, '0')
  const hh = String(hour).padStart(2, '0')
  const mi = String(minute).padStart(2, '0')
  return new Date(`${yy}-${mm}-${dd}T${hh}:${mi}:00-03:00`)
}

// ─── IDs fijos para poder reejecutar con upsert ───────────────────────────────

const IDS = {
  // Clubes
  PALERMO:   'qa-club-palermo',
  BELGRANO:  'qa-club-belgrano',
  CABALLITO: 'qa-club-caballito',

  // Canchas Palermo
  P_C1: 'qa-p-cancha-1',   // cristal, outdoor, activa
  P_C2: 'qa-p-cancha-2',   // moqueta, indoor, activa
  P_C3: 'qa-p-cancha-3',   // cemento, outdoor, INACTIVA

  // Canchas Belgrano
  B_C1: 'qa-b-cancha-1',
  B_C2: 'qa-b-cancha-2',

  // Cancha Caballito
  C_C1: 'qa-c-cancha-1',
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n🌱 AJPADELCLUB — Seed de datos QA')
  console.log('─'.repeat(45))

  // ── 1. CLUBES ────────────────────────────────────────────────────────────────
  console.log('\n📍 Creando clubes...')

  const trialEndsAt = new Date()
  trialEndsAt.setDate(trialEndsAt.getDate() + 30)

  const palermo = await prisma.club.upsert({
    where:  { id: IDS.PALERMO },
    update: {},
    create: {
      id:                 IDS.PALERMO,
      name:               'Club Palermo QA',
      slug:               'palermo-qa',
      address:            'Av. del Libertador 1234, Palermo, CABA',
      phone:              '+54 9 11 1000 0001',
      description:        'Club de prueba QA — suscripción trial',
      amenities:          ['Estacionamiento', 'Vestuarios', 'Bar'],
      subscriptionStatus: 'trial',
      trialEndsAt,
    },
  })
  console.log(`  ✓ ${palermo.name} (trial)`)

  const belgrano = await prisma.club.upsert({
    where:  { id: IDS.BELGRANO },
    update: {},
    create: {
      id:                 IDS.BELGRANO,
      name:               'Club Belgrano QA',
      slug:               'belgrano-qa',
      address:            'Av. Cabildo 2345, Belgrano, CABA',
      phone:              '+54 9 11 2000 0002',
      description:        'Club de prueba QA — suscripción activa',
      amenities:          ['Estacionamiento', 'Vestuarios'],
      subscriptionStatus: 'active',
    },
  })
  console.log(`  ✓ ${belgrano.name} (active)`)

  const caballito = await prisma.club.upsert({
    where:  { id: IDS.CABALLITO },
    update: {},
    create: {
      id:                 IDS.CABALLITO,
      name:               'Club Caballito QA',
      slug:               'caballito-qa',
      address:            'Av. Rivadavia 5678, Caballito, CABA',
      phone:              '+54 9 11 3000 0003',
      description:        'Club de prueba QA — suscripción suspendida',
      subscriptionStatus: 'suspended',
    },
  })
  console.log(`  ✓ ${caballito.name} (suspended)`)

  // ── 2. CANCHAS ───────────────────────────────────────────────────────────────
  console.log('\n🎾 Creando canchas...')

  // Palermo — 3 canchas
  await prisma.court.upsert({
    where:  { id: IDS.P_C1 },
    update: {},
    create: {
      id:           IDS.P_C1,
      clubId:       palermo.id,
      name:         'Cancha 1',
      surface:      'cristal',
      isIndoor:     false,
      isActive:     true,
      pricePerHour: 8000,
    },
  })
  console.log('  ✓ Palermo — Cancha 1 (cristal, outdoor, activa)')

  await prisma.court.upsert({
    where:  { id: IDS.P_C2 },
    update: {},
    create: {
      id:           IDS.P_C2,
      clubId:       palermo.id,
      name:         'Cancha 2',
      surface:      'moqueta',
      isIndoor:     true,
      isActive:     true,
      pricePerHour: 7000,
    },
  })
  console.log('  ✓ Palermo — Cancha 2 (moqueta, indoor, activa)')

  await prisma.court.upsert({
    where:  { id: IDS.P_C3 },
    update: {},
    create: {
      id:           IDS.P_C3,
      clubId:       palermo.id,
      name:         'Cancha 3',
      surface:      'cemento',
      isIndoor:     false,
      isActive:     false,           // ← INACTIVA para testear que no aparece
      pricePerHour: 6000,
    },
  })
  console.log('  ✓ Palermo — Cancha 3 (cemento, outdoor, INACTIVA)')

  // Belgrano — 2 canchas
  await prisma.court.upsert({
    where:  { id: IDS.B_C1 },
    update: {},
    create: {
      id:           IDS.B_C1,
      clubId:       belgrano.id,
      name:         'Cancha 1',
      surface:      'cristal',
      isIndoor:     false,
      isActive:     true,
      pricePerHour: 9000,
    },
  })
  await prisma.court.upsert({
    where:  { id: IDS.B_C2 },
    update: {},
    create: {
      id:           IDS.B_C2,
      clubId:       belgrano.id,
      name:         'Cancha 2',
      surface:      'moqueta',
      isIndoor:     true,
      isActive:     true,
      pricePerHour: 8000,
    },
  })
  console.log('  ✓ Belgrano — Cancha 1 y Cancha 2')

  // Caballito — 1 cancha
  await prisma.court.upsert({
    where:  { id: IDS.C_C1 },
    update: {},
    create: {
      id:           IDS.C_C1,
      clubId:       caballito.id,
      name:         'Cancha 1',
      surface:      'cristal',
      isIndoor:     false,
      isActive:     true,
      pricePerHour: 7500,
    },
  })
  console.log('  ✓ Caballito — Cancha 1')

  // ── 3. HORARIOS ───────────────────────────────────────────────────────────────
  // dayOfWeek: 0=Dom, 1=Lun, 2=Mar, 3=Mié, 4=Jue, 5=Vie, 6=Sáb
  console.log('\n🕐 Configurando horarios...')

  // Palermo Cancha 1: Lun-Dom (todos los días), 08:00-23:00, slots 90 min
  for (const day of [0, 1, 2, 3, 4, 5, 6]) {
    await prisma.courtSchedule.upsert({
      where:  { id: `qa-p-c1-day-${day}` },
      update: {},
      create: {
        id:           `qa-p-c1-day-${day}`,
        courtId:      IDS.P_C1,
        dayOfWeek:    day,
        openTime:     '08:00',
        closeTime:    '23:00',
        slotDuration: 90,
      },
    })
  }
  console.log('  ✓ Palermo Cancha 1 — Lun a Dom 08:00-23:00 (90 min)')

  // Palermo Cancha 2: Lun-Vie (1-5), 09:00-22:00, slots 60 min
  for (const day of [1, 2, 3, 4, 5]) {
    await prisma.courtSchedule.upsert({
      where:  { id: `qa-p-c2-day-${day}` },
      update: {},
      create: {
        id:           `qa-p-c2-day-${day}`,
        courtId:      IDS.P_C2,
        dayOfWeek:    day,
        openTime:     '09:00',
        closeTime:    '22:00',
        slotDuration: 60,
      },
    })
  }
  console.log('  ✓ Palermo Cancha 2 — Lun a Vie 09:00-22:00 (60 min)')

  // Palermo Cancha 3: SIN horarios (inactiva)
  console.log('  ↷ Palermo Cancha 3 — sin horarios (inactiva)')

  // Belgrano Cancha 1: Lun-Dom, 08:00-23:00, 60 min
  for (const day of [0, 1, 2, 3, 4, 5, 6]) {
    await prisma.courtSchedule.upsert({
      where:  { id: `qa-b-c1-day-${day}` },
      update: {},
      create: {
        id:           `qa-b-c1-day-${day}`,
        courtId:      IDS.B_C1,
        dayOfWeek:    day,
        openTime:     '08:00',
        closeTime:    '23:00',
        slotDuration: 60,
      },
    })
  }

  // Belgrano Cancha 2: Lun-Vie, 09:00-21:00, 60 min
  for (const day of [1, 2, 3, 4, 5]) {
    await prisma.courtSchedule.upsert({
      where:  { id: `qa-b-c2-day-${day}` },
      update: {},
      create: {
        id:           `qa-b-c2-day-${day}`,
        courtId:      IDS.B_C2,
        dayOfWeek:    day,
        openTime:     '09:00',
        closeTime:    '21:00',
        slotDuration: 60,
      },
    })
  }
  console.log('  ✓ Belgrano Cancha 1 y Cancha 2 — horarios configurados')

  // Caballito Cancha 1: Lun-Vie, 09:00-21:00, 60 min
  for (const day of [1, 2, 3, 4, 5]) {
    await prisma.courtSchedule.upsert({
      where:  { id: `qa-c-c1-day-${day}` },
      update: {},
      create: {
        id:           `qa-c-c1-day-${day}`,
        courtId:      IDS.C_C1,
        dayOfWeek:    day,
        openTime:     '09:00',
        closeTime:    '21:00',
        slotDuration: 60,
      },
    })
  }
  console.log('  ✓ Caballito Cancha 1 — Lun a Vie 09:00-21:00 (60 min)')

  // ── 4. BLOQUEO DE CANCHA ─────────────────────────────────────────────────────
  console.log('\n🚫 Creando bloqueo de cancha...')

  // Bloqueo futuro en Palermo Cancha 1: próximo lunes 12:00-14:00 ART
  // Buscar el próximo lunes
  const today = new Date()
  const artToday = new Date(today.toLocaleString('en-US', { timeZone: 'America/Argentina/Cordoba' }))
  const dayOfWeek = artToday.getDay() // 0=Dom
  const daysToNextMonday = dayOfWeek === 1 ? 7 : (8 - dayOfWeek) % 7
  const nextMondayOffset = daysToNextMonday === 0 ? 7 : daysToNextMonday

  const blockStart = artDate(nextMondayOffset, 12, 0)
  const blockEnd   = artDate(nextMondayOffset, 14, 0)

  const existingBlock = await prisma.courtBlock.findFirst({
    where: { courtId: IDS.P_C1, startTime: blockStart },
  })
  if (!existingBlock) {
    await prisma.courtBlock.create({
      data: {
        courtId:   IDS.P_C1,
        startTime: blockStart,
        endTime:   blockEnd,
        reason:    'Mantenimiento programado (QA)',
      },
    })
    console.log(`  ✓ Palermo Cancha 1 bloqueada el próximo lunes 12:00-14:00`)
  } else {
    console.log('  ↷ Bloqueo ya existente, se omite')
  }

  // ── 5. RESERVAS ───────────────────────────────────────────────────────────────
  // Precio Palermo C1: $8000/hr × 90min / 60 = $12.000 por turno
  console.log('\n📋 Creando reservas...')

  async function createBookingIfNew(data) {
    const existing = await prisma.booking.findFirst({
      where: { courtId: data.courtId, startTime: data.startTime },
    })
    if (!existing) {
      return prisma.booking.create({ data })
    }
    return existing
  }

  // B1 — Futura, próxima semana (miércoles 10:00), confirmed/pending
  const b1 = await createBookingIfNew({
    clubId:       palermo.id,
    courtId:      IDS.P_C1,
    playerName:   'Roberto Sánchez',
    playerPhone:  '+54 9 11 4444 4444',
    startTime:    artDate(7, 10, 0),
    endTime:      artDate(7, 11, 30),
    durationMin:  90,
    amount:       12000,
    paidAmount:   0,
    status:       'confirmed',
    paymentStatus:'pending',
    notes:        'Reserva QA — futura pendiente',
  })
  console.log('  ✓ B1 — Futura (7 días) — confirmed / pending')

  // B2 — Futura próxima, en 3 días (14:00), confirmed/partial
  const b2 = await createBookingIfNew({
    clubId:       palermo.id,
    courtId:      IDS.P_C1,
    playerName:   'María González',
    playerPhone:  '+54 9 11 5555 5555',
    startTime:    artDate(3, 14, 0),
    endTime:      artDate(3, 15, 30),
    durationMin:  90,
    amount:       12000,
    paidAmount:   6000,
    status:       'confirmed',
    paymentStatus:'partial',
    paymentMethod:'cash',
    notes:        'Reserva QA — futura pago parcial',
  })
  console.log('  ✓ B2 — Futura (3 días) — confirmed / partial ($6.000 de $12.000)')

  // B3 — Mañana (10:00), confirmed/paid — para testear slot ocupado
  await createBookingIfNew({
    clubId:       palermo.id,
    courtId:      IDS.P_C1,
    playerName:   'Carlos Rodríguez',
    playerPhone:  '+54 9 11 6666 6666',
    startTime:    artDate(1, 10, 0),
    endTime:      artDate(1, 11, 30),
    durationMin:  90,
    amount:       12000,
    paidAmount:   12000,
    status:       'confirmed',
    paymentStatus:'paid',
    paymentMethod:'transfer',
    notes:        'Reserva QA — mañana pagada (slot debe aparecer ocupado)',
  })
  console.log('  ✓ B3 — Mañana (10:00) — confirmed / paid — slot OCUPADO')

  // B4 — Pasada (semana pasada, miércoles 16:00), completed/paid CON expense
  const b4 = await createBookingIfNew({
    clubId:       palermo.id,
    courtId:      IDS.P_C1,
    playerName:   'Laura Fernández',
    playerPhone:  '+54 9 11 7777 7777',
    startTime:    artDate(-7, 16, 0),
    endTime:      artDate(-7, 17, 30),
    durationMin:  90,
    amount:       12000,
    paidAmount:   12000,
    status:       'completed',
    paymentStatus:'paid',
    paymentMethod:'mp',
    notes:        'Reserva QA — pasada completada con extras',
  })
  console.log('  ✓ B4 — Pasada (7 días atrás) — completed / paid')

  // B5 — Pasada (mes pasado), completed/paid, sin extras
  await createBookingIfNew({
    clubId:       palermo.id,
    courtId:      IDS.P_C1,
    playerName:   'Diego Martínez',
    playerPhone:  '+54 9 11 8888 8888',
    startTime:    artDate(-30, 10, 0),
    endTime:      artDate(-30, 11, 30),
    durationMin:  90,
    amount:       12000,
    paidAmount:   12000,
    status:       'completed',
    paymentStatus:'paid',
    paymentMethod:'cash',
    notes:        'Reserva QA — pasada hace un mes, sin extras',
  })
  console.log('  ✓ B5 — Pasada (30 días atrás) — completed / paid')

  // B6 — Cancelada (hace 2 semanas), cancelled/pending
  await createBookingIfNew({
    clubId:        palermo.id,
    courtId:       IDS.P_C1,
    playerName:    'Valentina López',
    playerPhone:   '+54 9 11 9999 9999',
    startTime:     artDate(-14, 18, 0),
    endTime:       artDate(-14, 19, 30),
    durationMin:   90,
    amount:        12000,
    paidAmount:    0,
    status:        'cancelled',
    paymentStatus: 'pending',
    cancelledAt:   artDate(-13, 10, 0),
    cancelReason:  'El jugador no pudo asistir — cancelación con anticipación (QA)',
    notes:         'Reserva QA — cancelada',
  })
  console.log('  ✓ B6 — Cancelada (14 días atrás) — cancelled / pending')

  // Reservas Cancha 2 Palermo (60 min, $7000/hr)
  await createBookingIfNew({
    clubId:       palermo.id,
    courtId:      IDS.P_C2,
    playerName:   'Andrés Pérez',
    playerPhone:  '+54 9 11 1111 2222',
    startTime:    artDate(2, 11, 0),
    endTime:      artDate(2, 12, 0),
    durationMin:  60,
    amount:       7000,
    paidAmount:   0,
    status:       'confirmed',
    paymentStatus:'pending',
    notes:        'Reserva QA — Cancha 2 Palermo, pasado mañana',
  })
  console.log('  ✓ B7 — Cancha 2 Palermo, futuro (2 días) — confirmed / pending')

  // Reservas Belgrano (para testear club distinto)
  await createBookingIfNew({
    clubId:       belgrano.id,
    courtId:      IDS.B_C1,
    playerName:   'Sofía Torres',
    playerPhone:  '+54 9 11 3333 4444',
    startTime:    artDate(4, 15, 0),
    endTime:      artDate(4, 16, 0),
    durationMin:  60,
    amount:       9000,
    paidAmount:   9000,
    status:       'confirmed',
    paymentStatus:'paid',
    paymentMethod:'transfer',
    notes:        'Reserva QA — Club Belgrano',
  })
  console.log('  ✓ B8 — Club Belgrano Cancha 1, futuro (4 días) — confirmed / paid')

  // ── 6. EXPENSES (extras de reserva) ──────────────────────────────────────────
  console.log('\n🧾 Creando expenses en reserva B4...')

  const existingExpense = await prisma.bookingExpense.findFirst({
    where: { bookingId: b4.id },
  })

  if (!existingExpense) {
    await prisma.bookingExpense.createMany({
      data: [
        {
          bookingId:      b4.id,
          clubId:         palermo.id,
          concepto:       'Agua mineral',
          categoria:      'Bebidas',
          cantidad:       2,
          precioUnitario: 800,
          observaciones:  'QA — expense de bebidas',
        },
        {
          bookingId:      b4.id,
          clubId:         palermo.id,
          concepto:       'Paletas de alquiler',
          categoria:      'Equipamiento',
          cantidad:       2,
          precioUnitario: 1500,
          observaciones:  'QA — alquiler de paletas',
        },
      ],
    })
    console.log('  ✓ Agua mineral x2 ($800 c/u) + Paletas x2 ($1.500 c/u)')
  } else {
    console.log('  ↷ Expenses ya existentes, se omiten')
  }

  // ── RESUMEN FINAL ─────────────────────────────────────────────────────────────
  console.log('\n' + '═'.repeat(45))
  console.log('✅ Seed QA completado con éxito')
  console.log('═'.repeat(45))

  console.log(`
📊 Datos cargados:
  • 3 clubes    → palermo-qa (trial) | belgrano-qa (active) | caballito-qa (suspended)
  • 6 canchas   → 3 Palermo (1 inactiva) | 2 Belgrano | 1 Caballito
  • Horarios    → Cancha 1 Pal (90 min, todos los días) | Cancha 2 Pal (60 min, lun-vie)
  • 1 bloqueo   → Palermo Cancha 1, próximo lunes 12:00-14:00
  • 8 reservas  → estados: pending, partial, paid, completed, cancelled
  • 2 expenses  → en reserva B4 (pasada): bebidas + equipamiento

📌 URLs de prueba:
  • Palermo público:   http://localhost:3000/palermo-qa
  • Palermo reservar:  http://localhost:3000/palermo-qa/book
  • Belgrano público:  http://localhost:3000/belgrano-qa
  • Caballito público: http://localhost:3000/caballito-qa
`)

  console.log(`
══════════════════════════════════════════════════════
PASO 2 — USUARIOS (requieren Supabase Auth)
══════════════════════════════════════════════════════

Los Profiles están ligados a auth.users de Supabase y no se
pueden crear por este script. Para crear los usuarios QA:

OPCIÓN A — Desde la app (recomendado):
  1. Ir a http://localhost:3000/register
  2. Registrar con estos emails:
       admin1@qa.ajpadel.test   (contraseña: QA_Admin1_2026!)
       admin2@qa.ajpadel.test   (contraseña: QA_Admin2_2026!)
       jugador1@qa.ajpadel.test (contraseña: QA_Player1_2026!)
       jugador2@qa.ajpadel.test (contraseña: QA_Player2_2026!)
       jugador3@qa.ajpadel.test (contraseña: QA_Player3_2026!)
  3. Tras registrar cada admin, ejecutar el SQL de abajo en
     Supabase para asignarle el club correcto.

OPCIÓN B — Desde Supabase Dashboard:
  1. Authentication → Users → Invite user (o create user)
  2. Mismos emails y contraseñas de arriba

SQL PARA ASIGNAR CLUB Y ROL DESPUÉS DEL REGISTRO:
────────────────────────────────────────────────────
  -- Reemplazar <USER_UUID> con el UUID real del auth.user

  -- Admin 1 → Club Palermo (trial)
  UPDATE profiles
  SET role = 'club_admin', "clubId" = '${IDS.PALERMO}',
      "fullName" = 'Admin Palermo QA', phone = '+54 9 11 0001 0001'
  WHERE id = '<USER_UUID_ADMIN1>';

  -- Admin 2 → Club Belgrano (active)
  UPDATE profiles
  SET role = 'club_admin', "clubId" = '${IDS.BELGRANO}',
      "fullName" = 'Admin Belgrano QA', phone = '+54 9 11 0002 0002'
  WHERE id = '<USER_UUID_ADMIN2>';

  -- Jugador 1 → sin club (player)
  UPDATE profiles
  SET role = 'player', "fullName" = 'Jugador Uno QA',
      nickname = 'jugador1', phone = '+54 9 11 0003 0003',
      "courtPosition" = 'drive', "playerLevel" = 'sexta'
  WHERE id = '<USER_UUID_JUGADOR1>';

  -- Player 4 — locked (to test isBlocked)
  UPDATE profiles
  SET "isBlocked" = true
  WHERE id = '<USER_UUID_JUGADOR4>';
══════════════════════════════════════════════════════
`)
}

main()
  .then(async () => { await prisma.$disconnect() })
  .catch(async (err) => {
    console.error('\n❌ Error durante el seed:', err.message)
    console.error(err)
    await prisma.$disconnect()
    process.exit(1)
  })
