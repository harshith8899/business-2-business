import { test, expect } from '@playwright/test'
import { login, testUsers, hasUser } from './helpers/auth.js'
import { testTitle } from './helpers/testData.js'
import { cleanupTestRows } from './helpers/cleanup.js'

test.beforeEach(async ({ page }) => {
  test.skip(!hasUser(testUsers.primary), 'E2E_USER1_EMAIL / E2E_USER1_PASSWORD not set')
  await login(page, testUsers.primary)
})

test.afterEach(async () => {
  await cleanupTestRows('business_service_requirements')
})

test('a logged-in user can post a Business Services requirement and lands on its detail page', async ({ page }) => {
  await page.goto('/#/business-services/requirements/new')
  const title = testTitle('Business services requirement')

  await page.getByLabel('Service needed *').selectOption('Audit')
  await page.getByLabel('What do you need help with? *').fill(title)
  await page.getByRole('button', { name: 'Post requirement' }).click()

  await expect(page).toHaveURL(/\/#\/business-services\/requirements\/[0-9a-f-]+$/)
  await expect(page.getByRole('heading', { name: title })).toBeVisible()
})

test('browsing Business Services providers shows the find-a-provider page', async ({ page }) => {
  await page.goto('/#/business-services')
  await expect(page.getByRole('heading', { name: 'Find a service provider' })).toBeVisible()
})
