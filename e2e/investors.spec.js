import { test, expect } from '@playwright/test'
import { login, testUsers, hasUser } from './helpers/auth.js'
import { testTitle } from './helpers/testData.js'
import { cleanupTestRows } from './helpers/cleanup.js'

test.beforeEach(async ({ page }) => {
  test.skip(!hasUser(testUsers.primary), 'E2E_USER1_EMAIL / E2E_USER1_PASSWORD not set')
  await login(page, testUsers.primary)
})

test.afterEach(async () => {
  await cleanupTestRows('funding_requirements')
})

test('a logged-in user can post a funding requirement and lands on its detail page', async ({ page }) => {
  await page.goto('/#/investors/requirements/new')
  const title = testTitle('Funding requirement')

  await page.getByLabel('Project title *').fill(title)
  await page.getByLabel('Project details *').fill('Expanding our CNC component unit, looking for growth capital.')
  await page.getByRole('button', { name: 'Post project' }).click()

  await expect(page).toHaveURL(/\/#\/investors\/requirements\/[0-9a-f-]+$/)
  await expect(page.getByRole('heading', { name: title })).toBeVisible()
})

test('browsing Investors shows the find-an-investor page', async ({ page }) => {
  await page.goto('/#/investors')
  await expect(page.getByRole('heading', { name: 'Find an investor' })).toBeVisible()
})
