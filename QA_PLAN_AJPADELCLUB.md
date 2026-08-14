# PLAN DE QA MANUAL — AJPADELCLUB

**Versión:** 1.0 | **Fecha:** 2026-08-04 | **Stack:** Next.js App Router · Prisma · Supabase · Tailwind · PWA

---

## ÍNDICE

1. [Top 10 Riesgos Actuales](#top-10-riesgos-actuales)
2. [Sección 1 — Matriz de Flujos E2E por Rol](#sección-1--matriz-de-flujos-e2e-por-rol)
3. [Sección 2 — Checklist por Pantalla](#sección-2--checklist-por-pantalla)
4. [Sección 3 — Casos Borde y Negativos](#sección-3--casos-borde-y-negativos)
5. [Sección 4 — Regresión Post-Migración UI/UX](#sección-4--regresión-post-migración-uiux)
6. [Sección 5 — Set de Datos de Prueba](#sección-5--set-de-datos-de-prueba)
7. [Sección 6 — Plan de Ejecución en 1 Jornada](#sección-6--plan-de-ejecución-en-1-jornada-8-horas)
8. [Sección 7 — Plantilla de Bug Report](#sección-7--plantilla-de-bug-report)
9. [Sección 8 — Criterio Go / No-Go Release](#sección-8--criterio-go--no-go-release)
10. [Top 20 Pruebas Automáticas Candidatas](#top-20-pruebas-automáticas-candidatas)
    "airun.globalSettings": {
---

## TOP 10 RIESGOS ACTUALES

| # | Riesgo | Impacto |
|---|--------|---------|
| 1 | **Pool de DB con `connection_limit=1`** — requests paralelos causan P2024 timeout | P0 — reservas que no cargan |
| 2 | **Rol `receptionist` sin restricciones diferenciadas** — acceso idéntico a club_admin sin validación explícita | P1 — escalada de privilegios |
| 3 | **Sin sistema de email** — cancelaciones/confirmaciones sin notificación al jugador | P1 — experiencia rota |
| 4 | **Sin gateway de pago real** — MP se trackea manualmente; riesgo de inconsistencia pagado/cobrado | P1 — finanzas erróneas |
| 5 | **Zona horaria ART hardcodeada** — si el club no es Argentina, horarios se calculan mal | P1 — slots incorrectos |
| 6 | **Double-submit en formularios** — sin debounce/disable en CTAs críticos | P1 — reservas duplicadas |
| 7 | **Sesión Supabase no revalidada on-focus** — usuario con sesión expirada ve UI sin error hasta intentar acción | P1 — UX rota |
| 8 | **`CourtBlock` vs `CourtSchedule`** — si un bloque no cubre exactamente el slot, puede haber disponibilidad falsa | P0 — doble reserva |
| 9 | **PWA service worker caché** — assets obsoletos servidos tras deploy (especialmente en mobile) | P1 — UI desactualizada |
| 10 | **`isBlocked` en Profile sin feedback claro** — usuario bloqueado puede iniciar sesión pero no hacer nada | P2 — experiencia confusa |

---

## SECCIÓN 1 — MATRIZ DE FLUJOS E2E POR ROL

---

### FLUJOS ADMIN (club_admin)

---

#### TC-A-01 | Login con credenciales válidas

- **Objetivo:** Verificar acceso correcto al dashboard admin
- **Precondiciones:** Usuario `club_admin` existente y activo en Supabase
- **Pasos:**
  1. Ir a `/login`
  2. Ingresar email y contraseña válidos
  3. Clic en "Iniciar sesión"
  4. Esperar redirect
- **Resultado esperado:** Redirige a `/dashboard`. Logo AJPADELCLUB visible. Sidebar con ítems correctos. Sin errores en consola.
- **Severidad si falla:** P0

---

#### TC-A-02 | Login con credenciales inválidas

- **Objetivo:** Verificar manejo de error en login
- **Precondiciones:** Ninguna
- **Pasos:**
  1. Ir a `/login`
  2. Ingresar email correcto + contraseña incorrecta
  3. Clic en "Iniciar sesión"
- **Resultado esperado:** Mensaje de error en español. No redirige. Campo contraseña limpiable. Botón vuelve a estado activo.
- **Severidad si falla:** P0

---

#### TC-A-03 | Logout

- **Objetivo:** Verificar cierre de sesión y limpieza de estado
- **Precondiciones:** Admin logueado
- **Pasos:**
  1. Desde `/dashboard`, localizar opción de logout (sidebar o menú)
  2. Confirmar logout
  3. Intentar volver a `/dashboard` mediante URL directa
- **Resultado esperado:** Redirige a `/login`. Cookie/token eliminado. URL directa no permite acceso.
- **Severidad si falla:** P0

---

#### TC-A-04 | Onboarding de club (primera vez)

- **Objetivo:** Verificar wizard de configuración inicial
- **Precondiciones:** Club recién creado, sin canchas configuradas. Ir a `/dashboard/onboarding`
- **Pasos:**
  1. Completar datos del club (nombre, dirección, teléfono)
  2. Agregar al menos 1 cancha (nombre, superficie, precio/hora)
  3. Configurar horario de la cancha (al menos 3 días)
  4. Finalizar wizard
- **Resultado esperado:** Club actualizado en DB. Canchas creadas. Schedules guardados. Redirige a `/dashboard`. No vuelve a mostrar onboarding.
- **Severidad si falla:** P1

---

#### TC-A-05 | Navegación principal admin (desktop)

- **Objetivo:** Verificar todos los ítems del sidebar funcionan
- **Precondiciones:** Admin logueado con club configurado
- **Pasos:**
  1. Desde `/dashboard` hacer clic en cada ítem del sidebar: Dashboard, Calendario, Reservas, Finanzas, Configuración
  2. Verificar que cada ruta carga correctamente
  3. Verificar estado activo (highlight) del ítem actual
- **Resultado esperado:** Cada ruta carga sin error 404/500. Active state correcto en cada ítem. Breadcrumb/título de página consistente.
- **Severidad si falla:** P1

---

#### TC-A-06 | Navegación principal admin (mobile)

- **Objetivo:** Verificar floating dock y topbar en mobile
- **Precondiciones:** Admin logueado. Viewport ≤ 768px (DevTools)
- **Pasos:**
  1. Verificar que aparece `MobileTopbar` y `MobileFloatingDock` (no sidebar)
  2. Navegar por todos los ítems del floating dock
  3. Verificar que el topbar muestra nombre del club/logo
- **Resultado esperado:** Sidebar desktop oculto. Dock y topbar visibles. Navegación funcional en todos los ítems.
- **Severidad si falla:** P1

---

#### TC-A-07 | Crear reserva manual (flujo completo)

- **Objetivo:** Verificar el flujo de nueva reserva desde admin
- **Precondiciones:** Admin logueado. Al menos 1 cancha activa con horarios configurados. Fecha futura disponible.
- **Pasos:**
  1. Ir a `/dashboard/bookings/new`
  2. Seleccionar cancha del dropdown
  3. Verificar que aparece vista semanal con slots
  4. Seleccionar un día con disponibilidad (slot verde/disponible)
  5. Seleccionar un slot horario
  6. Completar: nombre del jugador, teléfono
  7. (Opcional) Agregar notas
  8. Confirmar reserva
- **Resultado esperado:** Reserva creada con status `confirmed`. Aparece en `/dashboard/bookings`. Slot ya no disponible en disponibilidad semanal.
- **Severidad si falla:** P0

---

#### TC-A-08 | Vista semanal — días con y sin horarios

- **Objetivo:** Verificar que la vista semanal diferencia días configurados de los no configurados
- **Precondiciones:** Cancha con horarios solo en algunos días (ej: lunes, miércoles, viernes)
- **Pasos:**
  1. En `/dashboard/bookings/new`, seleccionar esa cancha
  2. Observar cada columna de la semana
- **Resultado esperado:** Días configurados muestran slots. Días sin configuración muestran "Sin turnos" o similar. Sin errores P2024 en consola del servidor.
- **Severidad si falla:** P0

---

#### TC-A-09 | View reservation list ( (pendiente por ver) no realizado deberia ser como primero esto una pagina de reservas para poder ver un historico y que haya un boton de reservas de hoy y me lleve a la agenda)

- **Objetivo:** Verificar listado con filtros
- **Precondiciones:** Al menos 5 reservas en distintos estados
- **Pasos:**
  1. Ir a `/dashboard/bookings`
  2. Verificar que se muestran las reservas con datos correctos (fecha, hora, cancha, jugador, estado, monto)
  3. Aplicar filtro por fecha
  4. Aplicar filtro por estado (confirmed / cancelled / completed)
  5. Aplicar filtro por cancha (si existe)
- **Resultado esperado:** Listado filtra correctamente. Paginación funcional. Estados muestran badge con color correcto.
- **Severidad si falla:** P1

---

#### TC-A-10 | Detalle de reserva

- **Objetivo:** Verificar pantalla de detalle con toda la info
- **Precondiciones:** Reserva existente
- **Pasos:**
  1. Desde `/dashboard/bookings`, clic en una reserva
  2. Verificar datos: jugador, cancha, fecha/hora, duración, monto, estado de pago
  3. Verificar módulo financiero visible
- **Resultado esperado:** Todos los datos correctos. `FinancialModule` visible. Acciones disponibles según estado.
- **Severidad si falla:** P1

---

#### TC-A-11 | Módulo financiero — registrar pago (pendiente por ver)

- **Objetivo:** Verificar registro de pago en reserva
- **Precondiciones:** Reserva con `paymentStatus: pending`
- **Pasos:**
  1. En detalle de reserva, ir al módulo financiero
  2. Seleccionar método de pago (efectivo / transferencia / MP)
  3. Ingresar monto a cobrar
  4. Confirmar pago
- **Resultado esperado:** `paymentStatus` cambia a `paid` o `partial` según monto. `paidAmount` actualizado. Toast de confirmación.
- **Severidad si falla:** P0

---

#### TC-A-12 | Agregar gastos/extras a reserva

- **Objetivo:** Verificar adición de line items (BookingExpense)
- **Precondiciones:** Reserva existente
- **Pasos:**
  1. En detalle de reserva, en `FinancialModule`
  2. Agregar expense: categoría "Bebidas", concepto "Agua", cantidad 2, precio unitario 500
  3. Guardar
  4. Verificar que aparece en el listado de expenses
  5. Editar el expense (cambiar precio)
  6. Eliminar el expense
- **Resultado esperado:** CRUD completo de expenses funcional. Totales actualizados correctamente.
- **Severidad si falla:** P1

---

#### TC-A-13 | Cancelar reserva (admin)

- **Objetivo:** Verificar flujo de cancelación
- **Precondiciones:** Reserva con status `confirmed`
- **Pasos:**
  1. En detalle de reserva, clic en "Cancelar reserva"
  2. Confirmar cancelación (con/sin motivo)
- **Resultado esperado:** Status cambia a `cancelled`. `cancelledAt` seteado. Slot vuelve a estar disponible. Lista de reservas refleja el cambio.
- **Severidad si falla:** P0

---

#### TC-A-14 | Reserva recurrente(pendiente por ver)

- **Objetivo:** Verificar creación de reservas repetidas
- **Precondiciones:** Reserva existente
- **Pasos:**
  1. En detalle de reserva, clic en `RepeatBookingButton`
  2. Seleccionar frecuencia/fechas
  3. Confirmar
- **Resultado esperado:** Se crean N reservas en las fechas seleccionadas con los mismos datos. Todas aparecen en el listado.
- **Severidad si falla:** P1

---

#### TC-A-15 | Calendario semanal (no hay)

- **Objetivo:** Verificar vista de calendaris
- **Precondiciones:** Al menos 3 reservas en la semana actual
- **Pasos:**
  1. Ir a `/dashboard/calendar`
  2. Verificar que las reservas aparecen en sus franjas horarias
  3. Navegar semana anterior/siguiente
  4. Hacer clic en una reserva del calendario
- **Resultado esperado:** Reservas en posición horaria correcta. Navegación funcional. Clic abre detalle.
- **Severidad si falla:** P1

---

#### TC-A-16 | Finanzas — resumen mensual

- **Objetivo:** Verificar pantalla de finanzas
- **Precondiciones:** Reservas con pagos registrados en el mes actual
- **Pasos:**
  1. Ir a `/dashboard/finances`
  2. Verificar métricas (ingresos totales, cantidad de reservas, promedio — validar con producto qué KPIs existen)
  3. Cambiar período (mes anterior)
  4. Aplicar filtro por cancha/estado
- **Resultado esperado:** Números correctos (suma de `paidAmount` de reservas `paid` en el período). Filtros funcionan. Sin errores.
- **Severidad si falla:** P0

---

#### TC-A-17 | Configuración de club

- **Objetivo:** Verificar edición de datos del club
- **Precondiciones:** Admin logueado
- **Pasos:**
  1. Ir a `/dashboard/settings`
  2. Editar nombre del club, dirección, teléfono
  3. Guardar
  4. Recargar página
- **Resultado esperado:** Datos persisten. Nombre del club actualizado en sidebar.
- **Severidad si falla:** P1

---

#### TC-A-18 | Configuración de canchas

- **Objetivo:** Verificar CRUD de canchas
- **Precondiciones:** Admin logueado
- **Pasos:**
  1. En `/dashboard/settings`, ir al panel de canchas
  2. Crear nueva cancha (nombre, superficie, precio, indoor/outdoor)
  3. Editar horario de la cancha (agregar día, modificar horario)
  4. Desactivar cancha
- **Resultado esperado:** Cancha creada aparece en dropdown de nueva reserva. Horarios guardados correctamente. Cancha inactiva no aparece en disponibilidad.
- **Severidad si falla:** P1

---

#### TC-A-19 | Sesión expirada

- **Objetivo:** Verificar manejo de sesión vencida
- **Precondiciones:** Admin logueado
- **Pasos:**
  1. Dejar sesión inactiva por tiempo extendido O manipular token desde DevTools
  2. Intentar realizar una acción (crear reserva, guardar configuración)
- **Resultado esperado:** Redirige a `/login` con mensaje de sesión expirada. No muestra datos del usuario anterior.
- **Severidad si falla:** P0

---

### FLUJOS JUGADOR (player)

---

#### TC-J-01 | Registro de nuevo jugador

- **Objetivo:** Verificar creación de cuenta
- **Precondiciones:** Email no registrado
- **Pasos:**
  1. Ir a `/register`
  2. Completar: email, contraseña, confirmar contraseña
  3. Enviar formulario
- **Resultado esperado:** Cuenta creada. Redirige a onboarding o dashboard jugador. Profile con role `player` creado en DB.
- **Severidad si falla:** P0

---

#### TC-J-02 | Onboarding jugador

- **Objetivo:** Verificar configuración inicial del perfil
- **Precondiciones:** Jugador recién registrado, sin perfil completo. Ir a `/jugador/onboarding`
- **Pasos:**
  1. Completar nombre completo, nickname, teléfono
  2. Seleccionar posición en cancha (drive / reves / ambas)
  3. Seleccionar nivel de juego
  4. Guardar
- **Resultado esperado:** Profile actualizado. Redirige a `/jugador`. No vuelve a mostrar onboarding.
- **Severidad si falla:** P1

---

#### TC-J-03 | Dashboard jugador

- **Objetivo:** Verificar pantalla principal del jugador
- **Precondiciones:** Jugador logueado con perfil completo
- **Pasos:**
  1. Ir a `/jugador`
  2. Verificar ActionGrid (acciones disponibles)
  3. Verificar que no hay acceso a rutas `/dashboard/*`
- **Resultado esperado:** ActionGrid funcional. Sin ítems de admin. Bienvenida personalizada con nombre del jugador.
- **Severidad si falla:** P1

---

#### TC-J-04 | Navegación jugador (mobile y desktop)

- **Objetivo:** Verificar navegación en ambos viewports
- **Precondiciones:** Jugador logueado
- **Pasos:**
  1. Desktop: verificar `PlayerDesktopSidebar` con ítems correctos
  2. Mobile (≤768px): verificar `PlayerMobileTopbar` + `PlayerMobileFloatingDock`
  3. Navegar a cada ítem disponible
- **Resultado esperado:** Navegación funcional. Sin ítems de admin visibles. Active states correctos.
- **Severidad si falla:** P1

---

#### TC-J-05 | Ver página pública de club

- **Objetivo:** Verificar página pública del club
- **Precondiciones:** Ninguna (sin login o con login jugador). Conocer el slug del club.
- **Pasos:**
  1. Ir a `/[clubSlug]`
  2. Verificar info del club (nombre, dirección, canchas disponibles)
  3. Verificar disponibilidad semanal de canchas
- **Resultado esperado:** Página carga con info real del club. Horarios disponibles visibles correctamente.
- **Severidad si falla:** P1

---

#### TC-J-06 | Reservar desde página pública (flujo completo)

- **Objetivo:** Verificar flujo de reserva pública completo
- **Precondiciones:** Club activo con canchas y horarios configurados. Fecha futura disponible.
- **Pasos:**
  1. Ir a `/[clubSlug]/book`
  2. Seleccionar cancha
  3. Ver disponibilidad semanal
  4. Seleccionar día y slot disponible
  5. Completar datos: nombre, teléfono
  6. Seleccionar método de pago (`card` o `at_club`)
  7. Confirmar reserva
- **Resultado esperado:** Reserva creada. Slot marcado como no disponible. Aparece en `/jugador/reservas`.
- **Severidad si falla:** P0

---

#### TC-J-07 | Ver historial de reservas

- **Objetivo:** Verificar listado de reservas del jugador
- **Precondiciones:** Jugador con al menos 3 reservas (pasadas / futuras / canceladas)
- **Pasos:**
  1. Ir a `/jugador/reservas`
  2. Verificar que aparecen las reservas del jugador (no de otros)
  3. Verificar datos: fecha, hora, cancha, club, estado
- **Resultado esperado:** Solo reservas propias. Datos correctos. Paginación funcional si hay muchas.
- **Severidad si falla:** P1

---

#### TC-J-08 | Cancelar reserva (jugador)

- **Objetivo:** Verificar cancelación desde la vista jugador
- **Precondiciones:** Jugador con reserva futura `confirmed`
- **Pasos:**
  1. En `/jugador/reservas`, localizar reserva futura
  2. Hacer clic en cancelar (`CancelBookingBtn`)
  3. Confirmar
- **Resultado esperado:** Reserva pasa a `cancelled`. Slot libera disponibilidad.
- **Severidad si falla:** P0

---

#### TC-J-09 | Editar perfil del jugador

- **Objetivo:** Verificar edición de perfil
- **Precondiciones:** Jugador logueado
- **Pasos:**
  1. Ir a `/jugador/perfil`
  2. Editar nombre, nickname, nivel de juego, posición
  3. Subir/cambiar avatar
  4. Guardar
  5. Recargar página
- **Resultado esperado:** Datos persisten. Avatar visible en sidebar/topbar.
- **Severidad si falla:** P1

---

#### TC-J-10 | Intento de acceso a rutas admin

- **Objetivo:** Verificar que jugador no accede a rutas restringidas
- **Precondiciones:** Jugador logueado
- **Pasos:**
  1. Intentar navegar directamente a `/dashboard`
  2. Intentar navegar a `/dashboard/finances`
  3. Intentar navegar a `/admin/clubs`
- **Resultado esperado:** Redirige a `/jugador` en todos los casos. No se muestra información del admin.
- **Severidad si falla:** P0

---

### FLUJOS SUPERADMIN

---

#### TC-S-01 | Gestión de clubes

- **Objetivo:** Verificar panel de superadmin
- **Precondiciones:** Usuario con role `superadmin`
- **Pasos:**
  1. Ir a `/admin/clubs`
  2. Verificar tabla con todos los clubes (nombre, admin, estado suscripción, revenue)
  3. Cambiar estado de un club (ej: `trial` → `active`)
- **Resultado esperado:** Listado completo. Cambio de estado persiste. Club afectado tiene acceso correcto según nuevo estado.
- **Severidad si falla:** P1

---

#### TC-S-02 | Protección de ruta superadmin

- **Objetivo:** Verificar que solo superadmin accede a `/admin`
- **Precondiciones:** Usuario `club_admin` logueado
- **Pasos:**
  1. Intentar navegar a `/admin/clubs`
- **Resultado esperado:** Redirige a `/dashboard` o muestra 403. No se muestra la tabla de clubes.
- **Severidad si falla:** P0

---

### FLUJOS PÚBLICOS

---

#### TC-P-01 | Landing page

- **Objetivo:** Verificar la página principal
- **Precondiciones:** Sin login
- **Pasos:**
  1. Ir a `/`
  2. Verificar branding (AJPADELCLUB, NO "PadelFlow")
  3. Verificar CTAs funcionales (links de registro/login)
- **Resultado esperado:** Branding correcto. Sin errores. Links activos.
- **Severidad si falla:** P1

---

#### TC-P-02 | Estado de suscripción pendiente / suspendida

- **Objetivo:** Verificar pantalla de bienvenida/pending
- **Precondiciones:** Club con `subscriptionStatus: pending` o `suspended`
- **Pasos:**
  1. Login como admin del club afectado
  2. Intentar acceder a `/dashboard`
- **Resultado esperado:** Redirige a `/bienvenido`. Mensaje de estado visible. Sin acceso a funcionalidades del dashboard.
- **Severidad si falla:** P1

---

## SECCIÓN 2 — CHECKLIST POR PANTALLA

### `/login`

| Aspecto | Qué validar |
|---------|-------------|
| **Funcional** | Login correcto → redirect según rol; error con credenciales inválidas; botón disabled durante loading |
| **Visual** | Watermark "AJ" (NO "PF"); imagen login-hero.jpg de calidad alta y sin pixelado; solo texto en español; sin "PadelFlow" ni texto en inglés |
| **Accesibilidad** | Labels en inputs; mensaje de error asociado con `aria-describedby`; botón con rol `button`; foco visible |
| **Responsive** | Mobile: formulario full-width centrado; Desktop: layout 2 columnas (imagen izq + form der) |

### `/register`

| Aspecto | Qué validar |
|---------|-------------|
| **Funcional** | Validación de email; contraseñas coinciden; rate limit (5 intentos/15min); email ya existente muestra error |
| **Visual** | Estética dark premium uniforme con login; sin texto en inglés |
| **Accesibilidad** | Errores de validación con `aria-describedby`; tab order lógico |
| **Responsive** | Mismo layout que login |

### `/dashboard` (home admin)

| Aspecto | Qué validar |
|---------|-------------|
| **Funcional** | Carga métricas del día/semana; links de acceso rápido funcionales |
| **Visual** | Nombre del club en sidebar; avatar/nombre del admin; sin "PadelFlow" |
| **Accesibilidad** | Todos los links con texto descriptivo |
| **Responsive** | Desktop: sidebar visible; Mobile: floating dock + topbar (sin sidebar) |

### `/dashboard/bookings`

| Aspecto | Qué validar |
|---------|-------------|
| **Funcional** | Listado paginado; filtros por fecha/estado/cancha; cada ítem clickeable → detalle |
| **Visual** | Badge de estado con color correcto (confirmed=verde, cancelled=rojo); empty state si no hay reservas |
| **Accesibilidad** | Tabla con headers semánticos; estados legibles por screen reader |
| **Responsive** | Tabla scrollable horizontal en mobile |

### `/dashboard/bookings/new`

| Aspecto | Qué validar |
|---------|-------------|
| **Funcional** | Dropdown muestra solo canchas activas; carga secuencial de 7 días (sin errores P2024); días sin horario muestran "Sin turnos"; slot seleccionado marcado visualmente; formulario valida campos obligatorios |
| **Visual** | Vista semanal legible; slots disponibles vs no disponibles diferenciados |
| **Accesibilidad** | Slots seleccionables con teclado |
| **Responsive** | Vista semanal scrollable en mobile; formulario compacto |

### `/dashboard/bookings/[bookingId]`

| Aspecto | Qué validar |
|---------|-------------|
| **Funcional** | Todos los datos de la reserva correctos; `FinancialModule` visible; CRUD de expenses funcional; cambio de `paymentStatus` funcional; botón cancelar funcional |
| **Visual** | Estado de pago con badge correcto; totales calculados correctamente |
| **Accesibilidad** | Acciones con labels descriptivos |
| **Responsive** | Layout apilado en mobile |

### `/dashboard/calendar`

| Aspecto | Qué validar |
|---------|-------------|
| **Funcional** | Reservas en posición horaria correcta; navegación semanal anterior/siguiente; clic en reserva abre detalle |
| **Visual** | Franjas horarias legibles; colores por estado o cancha |
| **Accesibilidad** | Navegación por teclado entre fechas |
| **Responsive** | Scroll horizontal para ver todas las canchas en mobile |

### `/dashboard/finances`

| Aspecto | Qué validar |
|---------|-------------|
| **Funcional** | Métricas correctas vs suma real de `paidAmount`; filtro por período; filtro por cancha; navegación mes anterior/siguiente |
| **Visual** | Números formateados en pesos ARS; sin decimales inconsistentes |
| **Accesibilidad** | Gráficos con texto alternativo o tabla de datos |
| **Responsive** | Cards apiladas en mobile; tabla scrollable |

### `/dashboard/settings`

| Aspecto | Qué validar |
|---------|-------------|
| **Funcional** | Editar datos del club y persistir; CRUD de canchas; CRUD de horarios por día; activar/desactivar cancha |
| **Visual** | Formularios con estados de validación claros (success/error) |
| **Accesibilidad** | Errores de formulario anunciados |
| **Responsive** | Tabs o secciones apiladas en mobile |

### `/jugador`

| Aspecto | Qué validar |
|---------|-------------|
| **Funcional** | ActionGrid con acciones relevantes; links funcionales; sin acceso a rutas admin |
| **Visual** | Sin ítems de admin; bienvenida personalizada con nombre del jugador |
| **Accesibilidad** | Grid con roles semánticos |
| **Responsive** | Grid adaptable 1-2 columnas en mobile |

### `/jugador/reservas`

| Aspecto | Qué validar |
|---------|-------------|
| **Funcional** | Solo reservas propias; cancelación funcional en reservas futuras; reservas pasadas no cancelables |
| **Visual** | Empty state si no hay reservas; estados diferenciados visualmente |
| **Accesibilidad** | Botón cancelar con confirmación accesible |
| **Responsive** | Cards/lista en mobile |

### `/jugador/perfil`

| Aspecto | Qué validar |
|---------|-------------|
| **Funcional** | Edición de todos los campos; upload de avatar; guardado persistente |
| **Visual** | Preview del avatar antes de guardar |
| **Accesibilidad** | Input file accesible por teclado |
| **Responsive** | Layout de una columna en mobile |

### `/[clubSlug]`

| Aspecto | Qué validar |
|---------|-------------|
| **Funcional** | Carga con slug válido; 404 con slug inválido; canchas activas visibles; disponibilidad correcta |
| **Visual** | Branding del club (logo, nombre); sin imágenes rotas |
| **Accesibilidad** | Imágenes con alt text |
| **Responsive** | Cards de canchas adaptables |

### `/[clubSlug]/book`

| Aspecto | Qué validar |
|---------|-------------|
| **Funcional** | Selección de cancha; vista semanal de disponibilidad; selección de slot; formulario de datos; confirmación; reserva creada en DB |
| **Visual** | Slots disponibles vs ocupados diferenciados visualmente |
| **Accesibilidad** | Slots seleccionables por teclado; errores de formulario anunciados |
| **Responsive** | Vista semanal scrollable; formulario mobile-friendly |

### `/admin/clubs` (superadmin)

| Aspecto | Qué validar |
|---------|-------------|
| **Funcional** | Tabla con todos los clubes; cambio de estado funcional; acceso solo para superadmin |
| **Visual** | Revenue formateado; estados con badges; sin datos de otros usuarios expuestos |
| **Accesibilidad** | Tabla con headers semánticos |
| **Responsive** | Tabla scrollable con columnas prioritarias |

---

## SECCIÓN 3 — CASOS BORDE Y NEGATIVOS

| # | Caso | Resultado Esperado | Severidad |
|---|------|--------------------|-----------|
| CE-01 | Login con email que no existe | Error genérico "Credenciales incorrectas" (no revelar que el email no existe) | P1 |
| CE-02 | Registro con email ya registrado | Error claro en español | P1 |
| CE-03 | Campo requerido vacío en nueva reserva (nombre/teléfono) | Validación in-line antes de enviar. No llega al API. | P1 |
| CE-04 | Reserva en slot ya ocupado (race condition) | API devuelve 409; mensaje de error; formulario permite reintentar | P0 |
| CE-05 | Reserva fuera del horario de la cancha (forzado por URL) | API devuelve 400; slot no aparece en disponibilidad normal | P0 |
| CE-06 | Seleccionar slot en día sin horario configurado | No muestra slots; "Sin turnos disponibles" | P1 |
| CE-07 | Semana completa sin ninguna disponibilidad (todas las canchas bloqueadas) | Empty state claro; sin error JS en consola | P1 |
| CE-08 | Double click en "Confirmar reserva" | Solo 1 reserva creada; botón disabled tras primer click | P0 |
| CE-09 | Refresh durante submit de formulario de reserva | No crea reserva duplicada; o si hay submit pendiente, mensaje de advertencia | P1 |
| CE-10 | Sesión expirada al intentar guardar cualquier formulario | Redirige a `/login` con mensaje; datos del formulario no perdidos (idealmente) | P0 |
| CE-11 | Error 500 en API de disponibilidad | Empty state + mensaje "Error al cargar disponibilidad"; no pantalla en blanco | P1 |
| CE-12 | Navegar a reserva inexistente `/dashboard/bookings/id-falso` | Página 404 con opción de volver al listado | P1 |
| CE-13 | Timeout de red al cargar semana (conexión lenta simulada en DevTools) | Loading state visible; mensaje de error si falla; opción de reintentar | P1 |
| CE-14 | Offline al intentar confirmar reserva | Toast de error de conexión; no se crea reserva ni queda en estado inconsistente | P1 |
| CE-15 | Jugador intenta acceder a `/dashboard` directamente por URL | Redirige a `/jugador` | P0 |
| CE-16 | Jugador intenta acceder a `/dashboard/finances` directamente por URL | Redirige a `/jugador` o muestra 403 | P0 |
| CE-17 | Admin accede a `/jugador` directamente | **Validar con producto** — ¿redirige o permite? Definir comportamiento esperado. | P1 |
| CE-18 | Reserva con `paymentStatus: paid` pero `paidAmount: 0` | No debe ser posible vía UI; validar que la API rechaza esta combinación | P0 |
| CE-19 | Reserva `cancelled` con intento de agregar expense | UI debe bloquear la acción o mostrar error; el API debe rechazarlo | P1 |
| CE-20 | Expense con cantidad 0 o precio negativo | Validación en formulario y/o API devuelve 400 | P1 |
| CE-21 | Cancha inactiva aparece en selector de nueva reserva | No debe aparecer en ningún dropdown | P0 |
| CE-22 | Slug de club con caracteres especiales en URL (`/mi club!`) | 404 correcto; sin error JS no manejado | P1 |
| CE-23 | Club con `subscriptionStatus: suspended` intenta usar el dashboard | Pantalla informativa en `/bienvenido`; sin acceso a funcionalidades | P0 |
| CE-24 | Jugador con `isBlocked: true` intenta hacer una reserva | Bloquea la acción con mensaje claro; no se crea la reserva | P0 |
| CE-25 | Monto de pago mayor al total de la reserva | **Validar con producto** — ¿se permite overpay? Definir comportamiento esperado. | P1 |
| CE-26 | Horario de cancha con `closeTime < openTime` (cierra a las 01:00 pasando medianoche) | Slots generados correctamente cruzando medianoche; no se rompe la generación | P0 |
| CE-27 | Reserva recurrente donde alguna fecha ya tiene otra reserva | Informa qué fechas no se pudieron crear; crea las disponibles sin abortar todo | P1 |
| CE-28 | Cambiar slug del club → URLs antiguas | `/viejo-slug` devuelve 404; ¿impacto en reservas existentes? Validar con producto. | P1 |
| CE-29 | Texto "PadelFlow" visible en alguna pantalla (branding legacy) | No debe aparecer en ningún lugar de la app | P1 |
| CE-30 | Texto en inglés visible en la app (excepto datos de usuario) | No debe aparecer; todo en español | P1 |
| CE-31 | `slotDuration` a 0 o negativo en schedule de cancha | Disponibilidad no rompe con loop infinito; error manejado | P0 |
| CE-32 | Usuario sin `clubId` asignado intenta usar el dashboard admin | Error controlado o redirect; no 500 sin manejar | P1 |
| CE-33 | Canchas con el mismo nombre en el mismo club | **Validar con producto** — ¿se permite? Podría confundir en dropdowns | P2 |
| CE-34 | PWA — abrir la app en mobile tras nuevo deploy sin refrescar | Service worker actualiza assets; UI no sirve versión obsoleta del bundle | P1 |

---

## SECCIÓN 4 — REGRESIÓN POST-MIGRACIÓN UI/UX

### Checklist de Navegación

- [ ] Admin desktop: sidebar visible en todas las rutas `/dashboard/*`
- [ ] Admin mobile (≤768px): floating dock + topbar visible (sin sidebar)
- [ ] Player desktop: `PlayerDesktopSidebar` en todas las rutas `/jugador/*`
- [ ] Player mobile: `PlayerMobileTopbar` + `PlayerMobileFloatingDock`
- [ ] Active state correcto al navegar (ítem activo highlighted)
- [ ] Al recargar página, active state sigue correcto
- [ ] Sin ítems de navegación admin visibles en vista jugador y viceversa
- [ ] Sin rutas que devuelvan 404 inesperado en el flujo normal

### Checklist de Branding

- [ ] "AJPADELCLUB" en todos lados (NO "PadelFlow", NO "Padel Flow", NO "PF")
- [ ] Watermark en login: texto "AJ" (NO "PF")
- [ ] Imagen login de alta calidad (NO pixelada, NO la versión anterior)
- [ ] Sin texto en inglés en ninguna pantalla de la app
- [ ] Logo correcto en sidebar, topbar, landing, y página pública del club
- [ ] Email de soporte correcto (`soporte@ajpadelclub.com`) en todos lados

### Checklist de Estética Dark Premium

- [ ] Fondo oscuro uniforme en todas las pantallas autenticadas
- [ ] Tokens de color consistentes (no mezcla de grises distintos sin razón)
- [ ] Tipografía coherente (mismo font, tamaños proporcionales)
- [ ] Cards con el mismo `border-radius` y `shadow` en todas las pantallas
- [ ] Botones primarios con el mismo color y estilo en todos los formularios
- [ ] Sin estilos inline o clases Tailwind inconsistentes mezcladas con el sistema de diseño

### Checklist de Estados de Componentes

- [ ] **Hover state** — en todos los botones, links e ítems de nav
- [ ] **Focus ring** — visible en todos los elementos interactivos (accesibilidad por teclado)
- [ ] **Disabled state** — visible en botones durante loading/submit
- [ ] **Loading state** — spinner o skeleton en todas las llamadas a API que tardan
- [ ] **Empty state** — en: listado de reservas vacío, semana sin disponibilidad, listado de canchas vacío, historial jugador vacío
- [ ] **Error state** — en: fallos de API, campos inválidos, sin conexión

### Checklist Sin Componentes Legacy

- [ ] No hay UI de versión anterior visible en ninguna pantalla
- [ ] No hay rutas huérfanas del diseño anterior (todas redirigen o muestran 404 controlado)
- [ ] No hay `console.log` de debug visibles en producción (revisar server logs)
- [ ] No hay `console.error` sin manejo visible al usuario

---

## SECCIÓN 5 — SET DE DATOS DE PRUEBA

### Usuarios

| Rol | Email | Contraseña | Club asignado | Notas |
|-----|-------|------------|---------------|-------|
| superadmin | super@ajpadel.test | QA_Super_2026! | N/A | Acceso global a todos los clubes |
| club_admin | admin1@club1.test | QA_Admin1_2026! | Club Palermo | Club en estado `trial` |
| club_admin | admin2@club2.test | QA_Admin2_2026! | Club Belgrano | Club en estado `active` |
| club_admin | admin3@club3.test | QA_Admin3_2026! | Club Caballito | Club en estado `suspended` |
| player | jugador1@test.com | QA_Player1_2026! | — | Perfil completo, 3+ reservas |
| player | jugador2@test.com | QA_Player2_2026! | — | Sin reservas (empty state) |
| player | jugador3@test.com | QA_Player3_2026! | — | Perfil incompleto (onboarding no completado) |
| player | jugador4@test.com | QA_Player4_2026! | — | `isBlocked: true` |

### Clubes

| Club | Slug | Estado suscripción | Canchas configuradas |
|------|------|--------------------|----------------------|
| Club Palermo | `palermo` | `trial` | 3 canchas |
| Club Belgrano | `belgrano` | `active` | 2 canchas |
| Club Caballito | `caballito` | `suspended` | 1 cancha |

### Canchas — Club Palermo

| Cancha | Superficie | Precio/hora | Interior | Activa | Horario configurado |
|--------|-----------|-------------|----------|--------|---------------------|
| Cancha 1 | cristal | $8.000 | No | ✅ Sí | Lun-Dom 08:00–23:00, slots 90 min |
| Cancha 2 | moqueta | $7.000 | Sí | ✅ Sí | Lun-Vie 09:00–22:00, slots 60 min |
| Cancha 3 | cemento | $6.000 | No | ❌ No | Sin horario (inactiva) |

### Reservas — Club Palermo / Cancha 1

| Descripción | Fecha | Status | PaymentStatus | PaidAmount | Notas |
|-------------|-------|--------|---------------|------------|-------|
| Futura — pendiente | Próxima semana | `confirmed` | `pending` | $0 | Jugador1 logueado |
| Futura — parcial | En 3 días | `confirmed` | `partial` | $4.000 | Jugador anónimo |
| Pasada — completa con extra | Semana pasada | `completed` | `paid` | $8.000 | Con expense "Bebidas" |
| Pasada — completa sin extra | Mes pasado | `completed` | `paid` | $8.000 | Sin extras |
| Cancelada | Hace 2 semanas | `cancelled` | `pending` | $0 | Con `cancelReason` |
| Futura pagada | Mañana | `confirmed` | `paid` | $8.000 | Slot adyacente bloqueado |

---

## SECCIÓN 6 — PLAN DE EJECUCIÓN EN 1 JORNADA (8 HORAS)

> **Prerequisito de la jornada:** App corriendo en entorno de staging o local. DB con datos de prueba cargados. Acceso a DevTools del browser y server logs. Browser: Chrome + Firefox. Dispositivo mobile o DevTools responsive.

---

### BLOQUE P0 — Crítico negocio `09:00–12:30` (~3.5h)

**Dependencia:** App operativa y DB con datos de prueba.

| Horario | Tarea | Casos de prueba |
|---------|-------|-----------------|
| 09:00–09:30 | Setup: verificar ambiente, cargar datos de prueba, acceder a server logs | — |
| 09:30–10:00 | Login / Logout admin y jugador + protección de rutas por rol | TC-A-01, TC-A-02, TC-A-03, TC-J-10, TC-S-02 |
| 10:00–10:45 | Crear reserva manual (admin) + vista semanal 7 días | TC-A-07, TC-A-08, CE-04, CE-08 |
| 10:45–11:15 | Flujo de pago y módulo financiero | TC-A-11, CE-18, CE-19 |
| 11:15–11:45 | Cancelar reserva (admin y jugador) + liberación de slot | TC-A-13, TC-J-08 |
| 11:45–12:15 | Reserva pública jugador (sin login) | TC-J-06, CE-04 |
| 12:15–12:30 | Sesión expirada + acceso cruzado de roles | TC-A-19, TC-J-10, CE-15, CE-16, CE-23 |

**Criterio de cierre P0:** Cero bugs P0 abiertos. Si hay 1 bug P0 bloqueante → pausar jornada para fix urgente antes de continuar.

---

### BLOQUE P1 — Importante `13:30–16:30` (~3h)

**Dependencia:** Bloque P0 sin bugs bloqueantes.

| Horario | Tarea | Casos de prueba |
|---------|-------|-----------------|
| 13:30–14:00 | Onboarding admin (wizard) + onboarding jugador | TC-A-04, TC-J-02 |
| 14:00–14:30 | Navegación completa desktop + mobile (ambos roles) | TC-A-05, TC-A-06, TC-J-03, TC-J-04 |
| 14:30–15:00 | Finanzas admin (métricas y filtros) + historial jugador | TC-A-16, TC-J-07 |
| 15:00–15:20 | Configuración de club y canchas | TC-A-17, TC-A-18 |
| 15:20–15:50 | Casos borde: red lenta, offline, double-submit, empty states | CE-09, CE-11, CE-12, CE-13, CE-14, CE-07 |
| 15:50–16:10 | Branding y texto: verificar AJ, AJPADELCLUB, sin inglés, sin PadelFlow | CE-29, CE-30 + Sección 4 checklist de branding |
| 16:10–16:30 | Reserva recurrente + calendario semanal | TC-A-14, TC-A-15 |

**Criterio de cierre P1:** Menos de 5 bugs P1 sin resolución documentada. Todos los bugs con reproducción clara y clasificados.

---

### BLOQUE P2 — Visual y Mejoras `16:45–17:30` (~45min)

**Dependencia:** Bloques P0 y P1 documentados.

| Horario | Tarea |
|---------|-------|
| 16:45–17:00 | Checklist de regresión UI: hover / focus / disabled / loading / empty / error states en todas las pantallas |
| 17:00–17:15 | Responsive en 3 breakpoints: 375px (mobile), 768px (tablet), 1280px (desktop) |
| 17:15–17:30 | Accesibilidad básica: tab order, labels visibles, contraste, screen reader spot check |

**Criterio de cierre P2:** Bugs P2 documentados y priorizados en backlog. No bloquean release.

---

## SECCIÓN 7 — PLANTILLA DE BUG REPORT

```
══════════════════════════════════════════════════════════════════
BUG REPORT — AJPADELCLUB QA
══════════════════════════════════════════════════════════════════

BUG ID:         BUG-[###]
TÍTULO:         [Descripción concisa de máx. 80 caracteres]

ROL AFECTADO:   [ ] Admin  [ ] Jugador  [ ] Superadmin  [ ] Todos  [ ] Sin login
ENTORNO:
  URL base:         ___________________________________
  Browser + versión: ___________________________________
  OS:               ___________________________________
  Viewport:         ___________________________________
  Fecha de test:    ___________________________________

PRIORIDAD:      [ ] P0 — Bloquea negocio
                [ ] P1 — Impacto alto
                [ ] P2 — Mejora / visual

SEVERIDAD:      [ ] Crítico — funcionalidad core rota
                [ ] Mayor — funcionalidad importante rota con workaround
                [ ] Menor — funcionalidad con inconveniencia
                [ ] Trivial — cosmético

FRECUENCIA:     [ ] Siempre (100%)
                [ ] Frecuente (>50%)
                [ ] Intermitente (<50%)
                [ ] Raro (difícil reproducir)

──────────────────────────────────────────────────────────────────
PRECONDICIONES
──────────────────────────────────────────────────────────────────
(Estado del sistema, usuarios, datos y configuración necesarios para reproducir)



──────────────────────────────────────────────────────────────────
PASOS PARA REPRODUCIR
──────────────────────────────────────────────────────────────────
1.
2.
3.
...



──────────────────────────────────────────────────────────────────
RESULTADO ACTUAL
──────────────────────────────────────────────────────────────────



──────────────────────────────────────────────────────────────────
RESULTADO ESPERADO
──────────────────────────────────────────────────────────────────



──────────────────────────────────────────────────────────────────
EVIDENCIA
──────────────────────────────────────────────────────────────────
  Screenshot:   [ ] Adjunto  [ ] No disponible
  Video:        [ ] Adjunto  [ ] No disponible
  Server log:   [ ] Adjunto  [ ] No disponible
  Console log:  [ ] Adjunto  [ ] No disponible



──────────────────────────────────────────────────────────────────
ÁREA IMPACTADA
──────────────────────────────────────────────────────────────────
  [ ] Auth / Sesión          [ ] Reservas              [ ] Disponibilidad / Slots
  [ ] Pagos / Finanzas       [ ] Canchas / Horarios    [ ] Perfil / Onboarding
  [ ] Navegación / UI        [ ] API                   [ ] Base de datos
  [ ] Calendario             [ ] Página pública         [ ] Superadmin / Clubes
  [ ] Mobile / Responsive    [ ] PWA / Offline          [ ] Branding / Copys

──────────────────────────────────────────────────────────────────
SOSPECHA TÉCNICA (opcional)
──────────────────────────────────────────────────────────────────
  Archivo / componente probable:
  Posible causa:
  Relacionado con bug conocido:

══════════════════════════════════════════════════════════════════
```

---

## SECCIÓN 8 — CRITERIO GO / NO-GO RELEASE

### ✅ GO — Se puede liberar cuando

- Cero bugs P0 abiertos sin fix deployado
- Máximo 3 bugs P1 abiertos, todos con workaround documentado y comunicado al equipo
- Todos los flujos P0 pasan sin fallo:
  - Login / logout correcto por rol
  - Crear reserva manual (admin)
  - Registrar pago en reserva
  - Cancelar reserva (admin y jugador)
  - Protección de rutas (jugador no accede a admin y viceversa)
- Branding 100% "AJPADELCLUB" — sin "PadelFlow" en ningún texto visible
- Disponibilidad semanal carga sin errores P2024 bajo carga normal (7 requests secuenciales)
- Página pública del club y formulario de reserva pública funcionan correctamente
- App usable en mobile (viewport 375px) para las acciones principales

### ❌ NO-GO — No se libera si

- Cualquier bug P0 abierto sin fix deployado y verificado
- Más de 5 bugs P1 abiertos sin workaround documentado
- El flujo de reserva pública está roto (pérdida directa de negocio y reputación)
- El módulo de pagos muestra montos incorrectos o permite estados inconsistentes (riesgo financiero)
- Un jugador puede ver datos de otro jugador o datos del admin (violación de privacidad)
- Un admin puede ver datos de otro club (violación de multi-tenancy)
- Texto "PadelFlow" visible en cualquier pantalla pública o autenticada
- Error 500 sin manejo en cualquier ruta autenticada principal
- App inaccesible o inutilizable en mobile (viewport 375px completamente roto)
- Pérdida de datos al guardar formularios críticos (reservas, pagos, configuración)

### Umbral máximo de bugs por severidad al release

| Severidad | Máx. bugs open | Condición para release |
|-----------|---------------|------------------------|
| **P0 Crítico** | 0 | Bloqueante absoluto. Sin excepción. |
| **P1 Mayor** | 3 | Solo con workaround documentado y aprobado |
| **P2 Menor** | Sin límite | Documentados en backlog priorizado |
| **Trivial** | Sin límite | Registrados, sin impacto en release |

---

## TOP 20 PRUEBAS AUTOMÁTICAS CANDIDATAS

> Para implementar en Playwright o Cypress. Ordenadas por impacto de negocio y ROI de automatización.

| # | Prueba a automatizar | Ruta / Componente clave |
|---|----------------------|-------------------------|
| 1 | Login exitoso → redirect correcto según rol (admin vs jugador) | `/login` + `/auth/home` |
| 2 | Login fallido → mensaje de error en español | `/login` |
| 3 | Crear reserva manual admin E2E completo (selección cancha → slot → datos → confirmar) | `/dashboard/bookings/new` |
| 4 | Disponibilidad semanal carga 7 días sin errores P2024 (requests secuenciales) | `getAvailableSlots` + `loadWeek` |
| 5 | Registrar pago en reserva → `paymentStatus` actualizado correctamente | `/dashboard/bookings/[id]` + `/api/bookings/[id]/payment` |
| 6 | Cancelar reserva → slot vuelve a estar disponible | `/api/bookings/[id]` PATCH + disponibilidad |
| 7 | Jugador no puede acceder a rutas admin (redirect enforcement) | Middleware auth |
| 8 | Reserva pública E2E sin login (club slug → cancha → slot → datos → confirmar) | `/[clubSlug]/book` |
| 9 | Slot ocupado no aparece como disponible | `getAvailableSlots` |
| 10 | Double-submit no crea reserva duplicada (botón deshabilitado tras primer click) | `/api/bookings` POST |
| 11 | Cancha inactiva no aparece en selector de nueva reserva | `/api/courts` GET |
| 12 | CRUD completo de expenses en reserva (crear, editar, eliminar) | `/api/bookings/[id]/expenses` |
| 13 | Superadmin puede cambiar estado de suscripción de un club | `/api/admin/clubs/[id]/status` |
| 14 | Sesión expirada redirige a `/login` al intentar acción autenticada | Middleware + Supabase session |
| 15 | Club suspended bloquea acceso al dashboard y redirige a `/bienvenido` | Auth + redirect logic |
| 16 | Registro de nuevo usuario → Profile con role `player` creado en DB | `/api/auth/register` |
| 17 | Filtros de finanzas devuelven montos que coinciden con suma real de `paidAmount` | `/dashboard/finances` |
| 18 | Editar perfil jugador → datos persisten tras reload | `/api/player/profile` PATCH |
| 19 | Reserva recurrente crea exactamente N reservas en las fechas correctas | `/api/bookings/repeat` POST |
| 20 | PWA offline → mensaje de error controlado; no pantalla en blanco | Service worker + `/[clubSlug]/book` |

---

*Generado en base al código fuente real del proyecto AJPADELCLUB.*
*Secciones marcadas "Validar con producto" requieren confirmación del equipo antes de ejecutar.*
*Última actualización: 2026-08-04*
