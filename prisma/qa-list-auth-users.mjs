import { createRequire } from 'module'
import { createClient } from '@supabase/supabase-js'

const require = createRequire(import.meta.url)
require('dotenv').config()
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

let page = 1
const all = []
while (true) {
  const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 200 })
  if (error) throw error
  all.push(...data.users)
  if (data.users.length < 200) break
  page += 1
}

console.log(`Total usuarios: ${all.length}\n`)
for (const u of all) {
  console.log(`${u.id}  ${u.email}  created:${u.created_at}`)
}
