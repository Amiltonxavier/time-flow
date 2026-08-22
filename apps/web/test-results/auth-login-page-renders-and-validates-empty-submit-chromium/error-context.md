# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: auth.spec.ts >> login page renders and validates empty submit
- Location: tests/e2e/auth.spec.ts:3:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'TimeFlow' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for getByRole('heading', { name: 'TimeFlow' })

```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test'
  2  | 
  3  | test('login page renders and validates empty submit', async ({ page }) => {
  4  |   await page.goto('/login')
> 5  |   await expect(page.getByRole('heading', { name: 'TimeFlow' })).toBeVisible()
     |                                                                 ^ Error: expect(locator).toBeVisible() failed
  6  |   await page.getByRole('button', { name: /iniciar sessão/i }).click()
  7  |   await expect(page.getByText(/e-mail é obrigatório|e-mail inválido/i).first()).toBeVisible()
  8  | })
  9  | 
  10 | test('login with seeded admin and lands on dashboard', async ({ page }) => {
  11 |   await page.goto('/login')
  12 |   await page.getByLabel(/e-mail/i).fill('admin@timeflow.dev')
  13 |   await page.getByLabel(/palavra-passe/i).fill('admin1234')
  14 |   await page.getByRole('button', { name: /iniciar sessão/i }).click()
  15 |   await expect(page).not.toHaveURL(/\/login/, { timeout: 15_000 })
  16 |   await expect(page.getByText(/bom dia, administrador/i)).toBeVisible()
  17 | })
```