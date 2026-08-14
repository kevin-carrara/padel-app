import { createRequire } from 'module'
import { createClient } from '@supabase/supabase-js'
import { PrismaClient } from '@prisma/client'

const require = createRequire(import.meta.url)
require('dotenv').config()
const prisma = new PrismaClient()
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

const email = process.argv[2]
if (!email) {
  console.error('Uso: node prisma/qa-check-user.mjs <email>')
  process.exit(1)
}

let page = 1
let found = null
while (true) {
  const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 200 })
  if (error) throw error
  found = data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase())
  if (found || data.users.length < 200) break
  page += 1
}

if (!found) {
  console.log('No se encontró usuario auth con ese email')
} else {
  console.log('auth user id:', found.id, found.email)
  const profile = await prisma.profile.findUnique({ where: { id: found.id } })
  console.log('profile:', profile)
}

await prisma.$disconnect()
