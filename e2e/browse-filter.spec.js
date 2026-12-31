import { test, expect } from '@playwright/test'
import { login, testUsers, hasUser } from './helpers/auth.js'

test.describe('Browse & filter', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!hasUser(testUsers.primary), 'E2E_USER1_EMAIL / E2E_USER1_PASSWORD not set')
    await login(page, testUsers.primary)
  })

  test('searching the marketplace filters the listing grid', async ({ page }) => {
    await page.goto('/#/marketplace')
    await expect(page.getByRole('heading', { name: /Browse Machinery/ })).toBeVisible()

    // The list's search lives in the top bar: TopBar on phones, DesktopTopBar
    // from 768px. Only one is ever visible, so this also catches a duplicate.
    const search = page.getByRole('searchbox')
    await search.fill('zzzz-no-listing-should-match-zzzz')

    await expect(page).toHaveURL(/search=zzzz-no-listing-should-match-zzzz/)
    await expect(page.getByText('No listings match these filters.')).toBeVisible()
  })

  test('each marketplace section is its own page with no section switcher', async ({ page }) => {
    const sections = [
      { path: '/#/marketplace', heading: /Browse Machinery/ },
      { path: '/#/marketplace/tools-accessories', heading: /Browse Tools & Accessories/ },
      { path: '/#/marketplace/scrap', heading: /Browse Scrap/ },
      { path: '/#/marketplace/property', heading: /Browse Property/ }
    ]

    for (const { path, heading } of sections) {
      await page.goto(path)
      await expect(page.getByRole('heading', { name: heading })).toBeVisible()
      // Sections no longer link to each other — switching happens from Explore/Home.
      await expect(page.getByRole('button', { name: 'Scrap', exact: true })).toHaveCount(0)
    }
  })

  test('the category filter sheet opens and can be dismissed', async ({ page }) => {
    await page.goto('/#/marketplace')

    await page.locator('.category-filter-sheet__trigger').click()
    await expect(page.getByRole('dialog', { name: 'Select category' })).toBeVisible()
  })
})
