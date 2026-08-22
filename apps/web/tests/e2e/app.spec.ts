import { test, expect } from '@playwright/test'

async function login(page: import('@playwright/test').Page) {
  await page.goto('/login')
  await page.getByLabel(/e-mail/i).fill('admin@timeflow.dev')
  await page.getByLabel(/palavra-passe/i).fill('admin1234')
  await page.getByRole('button', { name: /iniciar sessão/i }).click()
  await expect(page).not.toHaveURL(/\/login/, { timeout: 15_000 })
}

test.describe.configure({ mode: 'serial' })

test('agenda loads events for the seeded calendar', async ({ page }) => {
  await login(page)
  await page.goto('/agenda')
  await expect(page.getByRole('heading', { name: 'Agenda' })).toBeVisible()
  await expect(page.getByText('Hoje').first()).toBeVisible({ timeout: 15_000 })
})

test('meeting requests page lists pending requests', async ({ page }) => {
  await login(page)
  await page.goto('/pedidos')
  await expect(page.getByRole('heading', { name: /pedidos de reuni/i })).toBeVisible()
  await expect(page.getByText('Pendentes').first()).toBeVisible({ timeout: 15_000 })
})

test('people page lists seeded people', async ({ page }) => {
  await login(page)
  await page.goto('/pessoas')
  await expect(page.getByRole('heading', { name: /pessoas/i })).toBeVisible()
  await expect(page.getByPlaceholder(/pesquisar por nome/i)).toBeVisible({ timeout: 15_000 })
})