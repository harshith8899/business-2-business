import { test, expect } from '@playwright/test'
import { login, testUsers, hasUser } from './helpers/auth.js'

test.describe('Landing page (signed out)', () => {
  test('"Let’s get started" opens the sign-in popup, and Escape closes it', async ({ page }) => {
    await page.goto('/#/')
    await page.getByRole('button', { name: /Let’s get started/ }).first().click()

    const dialog = page.getByRole('dialog', { name: 'Let’s get started' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('button', { name: /Continue with Google/ })).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })

  test('"Sign in with email" goes to the existing login screen', async ({ page }) => {
    await page.goto('/#/')
    await page.getByRole('button', { name: /Let’s get started/ }).first().click()
    await page.getByRole('button', { name: 'Sign in with email' }).click()
    await expect(page).toHaveURL(/\/#\/login$/)
  })

  test('"Create account with email" goes to the existing register screen', async ({ page }) => {
    await page.goto('/#/')
    await page.getByRole('link', { name: 'Create account with email' }).click()
    await expect(page).toHaveURL(/\/#\/register$/)
  })

  test('visitors can open search without signing in', async ({ page }) => {
    await page.goto('/#/')
    await page.getByRole('link', { name: 'Try a search' }).click()
    await expect(page).toHaveURL(/\/#\/find$/)
    await expect(page.getByRole('searchbox', { name: 'Search' })).toBeVisible()
  })

  test('after sign-in the visitor returns to the post form they tapped', async ({ page }) => {
    test.skip(!hasUser(testUsers.primary), 'E2E_USER1_EMAIL / E2E_USER1_PASSWORD not set')

    await page.goto('/#/')
    await page.getByRole('button', { name: 'Post my machine' }).click()
    await page.getByRole('button', { name: 'Sign in with email' }).click()

    await page.getByLabel('Email').fill(testUsers.primary.email)
    await page.getByLabel('Password', { exact: true }).fill(testUsers.primary.password)
    await page.getByRole('button', { name: /Sign in/ }).click()
    await expect(page).toHaveURL(/\/#\/marketplace\/sell\/new$/)
  })
})

test.describe('Landing page (signed in)', () => {
  test('a signed-in user goes straight to Home', async ({ page }) => {
    test.skip(!hasUser(testUsers.primary), 'E2E_USER1_EMAIL / E2E_USER1_PASSWORD not set')

    await login(page, testUsers.primary)
    await page.goto('/#/')
    await expect(page.getByRole('heading', { name: /All in one app/ })).toHaveCount(0)
  })
})
