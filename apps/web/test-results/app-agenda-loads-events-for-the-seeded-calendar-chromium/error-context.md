# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.spec.ts >> agenda loads events for the seeded calendar
- Location: tests/e2e/app.spec.ts:13:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.fill: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByLabel(/e-mail/i)

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - generic [ref=e4]: "[plugin:vite:css] [postcss] /home/amiltonxavier/Desktop/www/time-flow/apps/web/src/styles/globals.css:133:5: The `border-frame` class does not exist. If `border-frame` is a custom class, make sure it is defined within a `@layer` directive."
  - generic [ref=e5]: /home/amiltonxavier/Desktop/www/time-flow/apps/web/src/styles/globals.css:133:4
  - generic [ref=e6]: "131 | /* Faixa preta do topo, à la top-banner de 1996 */ 132 | .top-banner { 133 | @apply flex h-14 shrink-0 items-center gap-2 border-b-4 border-frame bg-frame px-4 text-canvas; | ^ 134 | } 135 |"
  - generic [ref=e7]: at Input.error (/home/amiltonxavier/Desktop/www/time-flow/node_modules/.pnpm/postcss@8.5.26/node_modules/postcss/lib/input.js:135:16) at AtRule.error (/home/amiltonxavier/Desktop/www/time-flow/node_modules/.pnpm/postcss@8.5.26/node_modules/postcss/lib/node.js:166:32) at processApply (/home/amiltonxavier/Desktop/www/time-flow/node_modules/.pnpm/tailwindcss@3.4.19_tsx@4.23.12_yaml@2.9.0/node_modules/tailwindcss/lib/lib/expandApplyAtRules.js:380:29) at /home/amiltonxavier/Desktop/www/time-flow/node_modules/.pnpm/tailwindcss@3.4.19_tsx@4.23.12_yaml@2.9.0/node_modules/tailwindcss/lib/lib/expandApplyAtRules.js:551:9 at /home/amiltonxavier/Desktop/www/time-flow/node_modules/.pnpm/tailwindcss@3.4.19_tsx@4.23.12_yaml@2.9.0/node_modules/tailwindcss/lib/processTailwindFeatures.js:55:50 at async plugins (/home/amiltonxavier/Desktop/www/time-flow/node_modules/.pnpm/tailwindcss@3.4.19_tsx@4.23.12_yaml@2.9.0/node_modules/tailwindcss/lib/plugin.js:38:17) at async LazyResult.runAsync (/home/amiltonxavier/Desktop/www/time-flow/node_modules/.pnpm/postcss@8.5.26/node_modules/postcss/lib/lazy-result.js:299:11) at async runPostCSS (file:///home/amiltonxavier/Desktop/www/time-flow/node_modules/.pnpm/vite@8.2.2_@types+node@22.20.1_esbuild@0.28.2_jiti@1.21.7_tsx@4.23.12_yaml@2.9.0/node_modules/vite/dist/node/chunks/node.js:23223:19) at async compilePostCSS (file:///home/amiltonxavier/Desktop/www/time-flow/node_modules/.pnpm/vite@8.2.2_@types+node@22.20.1_esbuild@0.28.2_jiti@1.21.7_tsx@4.23.12_yaml@2.9.0/node_modules/vite/dist/node/chunks/node.js:23207:6) at async compileCSS (file:///home/amiltonxavier/Desktop/www/time-flow/node_modules/.pnpm/vite@8.2.2_@types+node@22.20.1_esbuild@0.28.2_jiti@1.21.7_tsx@4.23.12_yaml@2.9.0/node_modules/vite/dist/node/chunks/node.js:23137:26)
  - generic [ref=e8]:
    - text: Click outside, press Esc key, or fix the code to dismiss.You can also disable this overlay by setting
    - code [ref=e9]: server.hmr.overlay
    - text: to
    - code [ref=e10]: "false"
    - text: in
    - code [ref=e11]: vite.config.ts
    - text: .
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test'
  2  | 
  3  | async function login(page: import('@playwright/test').Page) {
  4  |   await page.goto('/login')
> 5  |   await page.getByLabel(/e-mail/i).fill('admin@timeflow.dev')
     |                                    ^ Error: locator.fill: Test timeout of 30000ms exceeded.
  6  |   await page.getByLabel(/palavra-passe/i).fill('admin1234')
  7  |   await page.getByRole('button', { name: /iniciar sessão/i }).click()
  8  |   await expect(page).not.toHaveURL(/\/login/, { timeout: 15_000 })
  9  | }
  10 | 
  11 | test.describe.configure({ mode: 'serial' })
  12 | 
  13 | test('agenda loads events for the seeded calendar', async ({ page }) => {
  14 |   await login(page)
  15 |   await page.goto('/agenda')
  16 |   await expect(page.getByRole('heading', { name: 'Agenda' })).toBeVisible()
  17 |   await expect(page.getByText('Hoje').first()).toBeVisible({ timeout: 15_000 })
  18 | })
  19 | 
  20 | test('meeting requests page lists pending requests', async ({ page }) => {
  21 |   await login(page)
  22 |   await page.goto('/pedidos')
  23 |   await expect(page.getByRole('heading', { name: /pedidos de reuni/i })).toBeVisible()
  24 |   await expect(page.getByText('Pendentes').first()).toBeVisible({ timeout: 15_000 })
  25 | })
  26 | 
  27 | test('people page lists seeded people', async ({ page }) => {
  28 |   await login(page)
  29 |   await page.goto('/pessoas')
  30 |   await expect(page.getByRole('heading', { name: /pessoas/i })).toBeVisible()
  31 |   await expect(page.getByPlaceholder(/pesquisar por nome/i)).toBeVisible({ timeout: 15_000 })
  32 | })
```