<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

## ⛔ REGLAS CRÍTICAS — NUNCA IGNORAR

### Proxy / Middleware
- **NUNCA crear `middleware.ts`** — está deprecado y causa un error fatal de arranque.
- El único interceptor de requests es `proxy.ts` en la raíz. Ya existe. No crear otro.
- Si necesitás lógica de middleware, editá `proxy.ts` directamente.
- Siempre hablarme en español latam.
<!-- END:nextjs-agent-rules -->
