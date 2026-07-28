import { test, expect } from '@playwright/test'

test.describe('Autenticación', () => {
  // These tests run without stored auth state
  test.use({ storageState: { cookies: [], origins: [] } })

  test('login con credenciales inválidas muestra error', async ({ page }) => {
    await page.goto('/login')
    await expect(page.locator('#lf-email')).toBeVisible()

    await page.fill('#lf-email', 'noexiste@test.com')
    await page.fill('#lf-password', 'contraseña-incorrecta')
    await page.click('button[type="submit"]')

    // Should stay on login and show an error
    await expect(page).toHaveURL(/\/login/)
    await expect(
      page.locator('text=/credencial|inválid|incorrecto|error/i').first()
    ).toBeVisible({ timeout: 8_000 })
  })

  test('login con credenciales válidas redirige al dashboard', async ({ page }) => {
    const email = process.env.E2E_CLUB_EMAIL!
    const password = process.env.E2E_CLUB_PASSWORD!

    await page.goto('/login')
    await page.fill('#lf-email', email)
    await page.fill('#lf-password', password)
    await page.click('button[type="submit"]')

    await page.waitForURL(/\/(dashboard|jugador|admin)/, { timeout: 15_000 })
    expect(page.url()).toMatch(/\/(dashboard|jugador|admin)/)
  })

  test('logout redirige a /login', async ({ page }) => {
    // Login first
    const email = process.env.E2E_CLUB_EMAIL!
    const password = process.env.E2E_CLUB_PASSWORD!

    await page.goto('/login')
    await page.fill('#lf-email', email)
    await page.fill('#lf-password', password)
    await page.click('button[type="submit"]')
    await page.waitForURL(/\/(dashboard|jugador|admin)/, { timeout: 15_000 })

    // Submit the signout form
    await page.evaluate(() => {
      const form = document.querySelector('form[action="/api/auth/signout"]') as HTMLFormElement
      if (form) form.submit()
    })

    await page.waitForURL(/\/login/, { timeout: 10_000 })
    expect(page.url()).toContain('/login')
  })
})
