import { test, expect } from '@playwright/test'

test('login page renders and validates empty submit', async ({ page }) => {
  await page.goto('/login')
  await expect(page.getByRole('heading', { name: 'TimeFlow' })).toBeVisible()
  await page.getByRole('button', { name: /iniciar sessão/i }).click()
  await expect(page.getByText(/e-mail é obrigatório|e-mail inválido/i).first()).toBeVisible()
})

test('login with seeded admin and lands on dashboard', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel(/e-mail/i).fill('admin@timeflow.dev')
  await page.getByLabel(/palavra-passe/i).fill('admin1234')
  await page.getByRole('button', { name: /iniciar sessão/i }).click()
  await expect(page).not.toHaveURL(/\/login/, { timeout: 15_000 })
  await expect(page.getByText(/bom dia, administrador/i)).toBeVisible()
})