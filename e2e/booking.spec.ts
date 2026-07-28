import { test, expect } from '@playwright/test'

// All tests in this file use the stored club-admin auth state (set up in auth.setup.ts)

test.describe('Reservas', () => {
  test('puede navegar al listado de reservas', async ({ page }) => {
    await page.goto('/dashboard/bookings')
    await expect(page).toHaveURL(/\/dashboard\/bookings/)
    // Page should load without error boundary
    await expect(page.locator('text=/reserva/i').first()).toBeVisible({ timeout: 10_000 })
  })

  test('puede acceder al formulario de nueva reserva', async ({ page }) => {
    await page.goto('/dashboard/bookings/new')
    await expect(page).toHaveURL(/\/dashboard\/bookings\/new/)

    // The date picker should be visible
    await expect(page.locator('#nb-date')).toBeVisible({ timeout: 10_000 })
    // Player name field should be visible
    await expect(page.locator('#nb-player-name')).toBeVisible()
  })

  test('crear una reserva completa (requiere cancha y horarios disponibles)', async ({ page }) => {
    await page.goto('/dashboard/bookings/new')
    await expect(page.locator('#nb-date')).toBeVisible({ timeout: 10_000 })

    // Set today's date
    const today = new Date().toISOString().split('T')[0]
    await page.fill('#nb-date', today)

    // Wait for time slots to load
    await page.waitForTimeout(1_500)

    // Check if there are any available time slots
    const slots = page.locator('[data-slot-available="true"], button:has-text(":00"), button:has-text(":30")')
    const slotCount = await slots.count()

    if (slotCount === 0) {
      test.skip()
      return
    }

    // Click the first available slot
    await slots.first().click()

    // Fill player name
    await page.fill('#nb-player-name', 'Jugador Test E2E')

    // Submit
    const submitBtn = page.locator('button[type="submit"]')
    await expect(submitBtn).toBeEnabled({ timeout: 5_000 })
    await submitBtn.click()

    // Should redirect to the booking detail or bookings list
    await page.waitForURL(/\/dashboard\/bookings/, { timeout: 15_000 })
    expect(page.url()).toMatch(/\/dashboard\/bookings/)
  })
})

test.describe('Dashboard — acceso autenticado', () => {
  test('dashboard carga correctamente', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/\/dashboard/)
    // Should not redirect to login
    expect(page.url()).not.toContain('/login')
    // Some content should be visible
    await expect(page.locator('main, [role="main"]').first()).toBeVisible({ timeout: 10_000 })
  })

  test('ruta protegida sin auth redirige a login', async ({ page }) => {
    // Use empty context (no auth)
    await page.context().clearCookies()
    await page.goto('/dashboard')
    await page.waitForURL(/\/login/, { timeout: 10_000 })
    expect(page.url()).toContain('/login')
  })
})
