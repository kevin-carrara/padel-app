@AGENTS.md

# AJ Padel Club — Guía de desarrollo

## Stack
- **Next.js 16** App Router + Turbopack
- **React 19** — Server Components por defecto, `'use client'` solo cuando necesario
- **Prisma v6** + **Supabase PostgreSQL** — usar `prisma db push` (no `migrate dev`, hay drift)
- **@phosphor-icons/react v2** — importar siempre de `'@phosphor-icons/react'` (no `/dist/ssr`)
- **next/image** — toda imagen externa usa `<Image>`, nunca `<img>`

## Sistema de diseño: Luminous Velocity (LV)

El único design system activo es **Luminous Velocity**. Athletic Heritage está eliminado.

### Paleta
```
Fondo:    #051424  (--lv-bg)
Card:     rgba(18,33,49,0.55)  (--lv-bg-card)
Primario: #b7c4ff  (--lv-primary)
Acento:   #00dbe9  (--lv-accent)
Acción:   #0052ff  (--lv-action)
Texto:    #d4e4fa  (--lv-text)
Borde:    rgba(183,196,255,0.09)  (--lv-border)
```

### Cómo aplicar estilos
1. **CSS con prefijo por módulo** en un string dentro del mismo archivo (`const css = \`...\``), inyectado via `<style dangerouslySetInnerHTML={{ __html: css }}>` en el Server Component.  
   Prefijos usados: `pd-` (jugador), `mr-` (mis reservas), `bd-` (booking detail), `pp-` (player profile), `cd-` (club directory), `pb-` (public booking), `lf-` (login form), etc.
2. **Inline styles** para variaciones o props dinámicas (colores calculados, anchos variables).
3. **`globals.css`** solo contiene: tokens LV (`:root`), reset base (`@layer base`), clase `.logo`, focus-visible, scrollbar, y `@keyframes lv-pulse`.
4. **Tailwind** disponible pero no preferido para UI nueva — usarlo solo para utilidades de layout cuando es más claro.

### Lo que NO hacer
- No usar variables CSS `--racing-green`, `--sand`, `--cognac`, `--hickory` (eliminadas)
- No usar clases globales del Athletic Heritage (`btn-primary`, `badge-teal`, `section-label`, etc.) — no existen más
- No crear componentes Shadcn nuevos — el proyecto no los usa activamente
- No importar `@phosphor-icons/react/dist/ssr`

## Estructura de rutas API
```
/api/auth/*          — Supabase auth (login, signout, callback)
/api/bookings/*      — CRUD reservas (club admin)
/api/player/*        — Endpoints del jugador (onboarding, profile, bookings)
/api/clubs/*         — Gestión de clubes
/api/courts/*        — Gestión de canchas
```

## Componentes compartidos relevantes
- `lib/sk.ts` — helper `sk.bar()` / `sk.card()` para loading.tsx skeletons
- `lib/auth/home-path.ts` — `getHomePathForRole()` para redirección post-login
- `lib/booking/rules.ts` — `canCancel()` regla de negocio de cancelación

## Tests E2E (Playwright)
```bash
# Requiere .env.test.local con E2E_CLUB_EMAIL y E2E_CLUB_PASSWORD
npm run test:e2e          # correr todos
npm run test:e2e:ui       # modo interactivo
npm run test:e2e:report   # ver último reporte HTML
```
Los tests viven en `e2e/`. El estado de auth se guarda en `e2e/.auth/` (gitignored).

## Base de datos
- **Schema drift** detectado — usar siempre `prisma db push` en lugar de `prisma migrate dev`
- Después de cambios en `schema.prisma`: detener dev server → `npx prisma generate` → reiniciar
- El archivo DLL de Prisma puede quedar bloqueado si el dev server está corriendo durante `generate`

## Convenciones de nombres
- Rutas y archivos: kebab-case
- Componentes React: PascalCase
- Nombre de marca en UI: **AJ Padel Club** (no "AJClubPadel" ni "Ajpadelclub")
- Emails técnicos: `soporte@ajpadelclub.com` (no cambiar)
