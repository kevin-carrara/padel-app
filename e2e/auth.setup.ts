import { test as setup, expect } from '@playwright/test'
import path from 'path'

const AUTH_FILE = path.join(__dirname, '.auth/club-admin.json')

setup('authenticate as club admin', async ({ page }) => {
  const email = process.env.E2E_CLUB_EMAIL
  const password = process.env.E2E_CLUB_PASSWORD

  if (!email || !password) {
    throw new Error(
      'Missing E2E_CLUB_EMAIL or E2E_CLUB_PASSWORD environment variables.\n' +
      'Create a .env.test.local file with these values to run E2E tests.'
    )
  }

  await page.goto('/login')
  await expect(page.locator('#lf-email')).toBeVisible()

  await page.fill('#lf-email', email)
  await page.fill('#lf-password', password)
  await page.click('button[type="submit"]')

  // Wait for role-based redirect to settle
  await page.waitForURL(/\/(dashboard|jugador|admin)/, { timeout: 15_000 })

  await page.context().storageState({ path: AUTH_FILE })
})
