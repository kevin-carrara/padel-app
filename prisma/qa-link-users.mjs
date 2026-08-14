/**
 * qa-link-users.mjs
 *
 * Busca en Supabase Auth los usuarios QA (por email) ya registrados
 * y actualiza sus `profiles` con rol / club / datos de prueba.
 *
 * Requiere que ya hayas registrado (o invitado) estos emails:
 *   admin1@qa.ajpadel.test
 *   admin2@qa.ajpadel.test
 *   jugador1@qa.ajpadel.test
 *   jugador2@qa.ajpadel.test
 *   jugador3@qa.ajpadel.test
 *
 * Uso:
 *   node prisma/qa-link-users.mjs
 */

import { createRequire } from 'module'
import { createClient } from '@supabase/supabase-js'
import { PrismaClient } from '@prisma/client'

const require = createRequire(import.meta.url)
require('dotenv').config()

const prisma = new PrismaClient()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  console.error('❌ Falta NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env')
  process.exit(1)
}

const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
})

const IDS = {
  PALERMO:  'qa-club-palermo',
  BELGRANO: 'qa-club-belgrano',
}

// Perfil que se aplica a cada email QA
const PROFILE_UPDATES = {
  'admin1@qa.ajpadel.test': {
    role:     'club_admin',
    clubId:   IDS.PALERMO,
    fullName: 'Admin Palermo QA',
    phone:    '+54 9 11 0001 0001',
  },
  'admin2@qa.ajpadel.test': {
    role:     'club_admin',
    clubId:   IDS.BELGRANO,
    fullName: 'Admin Belgrano QA',
    phone:    '+54 9 11 0002 0002',
  },
  'jugador1@qa.ajpadel.test': {
    role:          'player',
    fullName:      'Jugador Uno QA',
    nickname:      'jugador1',
    phone:         '+54 9 11 0003 0003',
    courtPosition: 'drive',
    playerLevel:   'sexta',
  },
  'jugador2@qa.ajpadel.test': {
    role:          'player',
    fullName:      'Jugador Dos QA',
    nickname:      'jugador2',
    phone:         '+54 9 11 0004 0004',
    courtPosition: 'reves',
    playerLevel:   'quinta',
  },
  'jugador3@qa.ajpadel.test': {
    role:          'player',
    fullName:      'Jugador Tres QA',
    nickname:      'jugador3',
    phone:         '+54 9 11 0005 0005',
    courtPosition: 'drive',
    playerLevel:   'septima',
    isBlocked:     true, // ← para testear isBlocked
  },
}

async function findAuthUserByEmail(email) {
  // listUsers no filtra por email de forma nativa en todas las versiones,
  // así que paginamos y buscamos.
  let page = 1
  const perPage = 200
  while (true) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage })
    if (error) throw error
    const found = data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase())
    if (found) return found
    if (data.users.length < perPage) return null
    page += 1
  }
}

async function main() {
  console.log('\n🔗 AJPADELCLUB — Vinculando usuarios QA a profiles')
  console.log('─'.repeat(45))

  for (const [email, updateData] of Object.entries(PROFILE_UPDATES)) {
    const authUser = await findAuthUserByEmail(email)

    if (!authUser) {
      console.log(`  ✗ ${email} — no encontrado en Supabase Auth (¿lo registraste?)`)
      continue
    }

    await prisma.profile.upsert({
      where:  { id: authUser.id },
      update: updateData,
      create: { id: authUser.id, ...updateData },
    })

    console.log(`  ✓ ${email} → ${authUser.id} (${updateData.role}${updateData.clubId ? ', club: ' + updateData.clubId : ''})`)
  }

  console.log('\n✅ Vinculación completada\n')
}

main()
  .then(async () => { await prisma.$disconnect() })
  .catch(async (err) => {
    console.error('\n❌ Error durante la vinculación:', err.message)
    console.error(err)
    await prisma.$disconnect()
    process.exit(1)
  })
