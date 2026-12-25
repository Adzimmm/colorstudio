import { expect, test, type Page } from '@playwright/test'

const field = (page: Page, name: string) => page.getByRole('combobox', { name, exact: true })
const ratio = (page: Page, value: string) => page.getByRole('heading', { name: `${value}:1`, exact: true })
const level = (page: Page, name: string) => page.getByRole('listitem').filter({ hasText: name })

test('judges the unrounded ratio', async ({ page }) => {
  await page.goto('/contrast?t=777777&b=ffffff&utm_source=x')
  await expect(ratio(page, '4.47')).toBeVisible()
  await expect(level(page, 'Large text and UI')).toContainText('Pass')
  await expect(level(page, 'Normal text, AA 4.5')).toContainText('Fail')
  await field(page, 'Text').fill('767676')
  await field(page, 'Text').press('Enter')
  await expect(ratio(page, '4.54')).toBeVisible()
  await expect(level(page, 'Normal text, AA 4.5')).toContainText('Pass')
  await expect(level(page, 'Normal text, AAA')).toContainText('Fail')
  await expect(page).toHaveURL(/\/contrast\?t=767676&b=ffffff$/)
})

test('fixes a failing pair, and Back undoes it', async ({ page }) => {
  await page.goto('/contrast')
  await expect(ratio(page, '1.50')).toBeVisible()
  await expect(page.getByText('No lighter text color can pass on this background.')).toBeVisible()
  await page.getByRole('button', { name: 'Apply #008576' }).click()
  await expect(ratio(page, '4.54')).toBeVisible()
  await expect(page.getByText('This pair already meets 4.5:1.')).toBeVisible()
  await expect(page.getByRole('button', { name: /^Apply/ })).toBeHidden()
  await page.goBack()
  await expect(ratio(page, '1.50')).toBeVisible()
  await expect(field(page, 'Text')).toHaveValue('#70E6D2')
})

test('can change the background, and offers both directions', async ({ page }) => {
  await page.goto('/contrast?t=808080&b=777777')
  await page.getByText('Large', { exact: true }).click()
  await page.getByRole('radio', { name: 'Background' }).check({ force: true })
  await expect(page.getByRole('heading', { name: 'Darker' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Lighter' })).toBeVisible()
  await page.getByRole('button', { name: /^Apply/ }).last().click()
  await expect(field(page, 'Text')).toHaveValue('#808080')
  await expect(field(page, 'Background')).not.toHaveValue('#777777')
  await expect(level(page, 'Large text and UI')).toContainText('Pass')
})

test('gives useful advice when nothing passes', async ({ page }) => {
  await page.goto('/contrast?t=808080&b=777777')
  await page.getByRole('radio', { name: /AAA/ }).check({ force: true })
  await expect(page.getByText('No text color can reach 7:1 on this background. Try a lower target, or change both colors.')).toBeVisible()
  await page.goto('/contrast?t=ffffff&b=777777')
  await page.getByRole('radio', { name: /AAA/ }).check({ force: true })
  await expect(page.getByText('Try changing the background instead.')).toBeVisible()
})

test('swaps, and moves between screens with the colour', async ({ page }) => {
  await page.goto('/?c=3366cc')
  await page.getByRole('link', { name: 'Check contrast' }).click()
  await expect(page).toHaveURL(/\/contrast\?t=3366cc&b=ffffff$/)
  await expect(page.getByRole('main')).toBeFocused()
  await page.getByRole('button', { name: 'Swap' }).click()
  await expect(field(page, 'Text')).toHaveValue('#FFFFFF')
  await expect(field(page, 'Background')).toHaveValue('#3366CC')
  await page.getByRole('link', { name: 'Open background in Color' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('#3366CC')
  await page.goBack()
  await expect(field(page, 'Background')).toHaveValue('#3366CC')
})

test('reports an invalid link but keeps the readable colour', async ({ page }) => {
  await page.goto('/contrast?t=nope&b=112233')
  await expect(page.getByRole('alert')).toHaveText('That link has an invalid color')
  await expect(field(page, 'Background')).toHaveValue('#112233')
})

test('works by keyboard', async ({ page }) => {
  await page.goto('/contrast')
  await page.getByRole('radio', { name: '4.5 AA' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('radio', { name: /AAA/ })).toBeChecked()
  const apply = page.getByRole('button', { name: /^Apply/ })
  await apply.focus()
  await page.keyboard.press('Enter')
  await expect(level(page, 'Normal text, AAA')).toContainText('Pass')
  await expect(page.getByRole('heading', { name: 'Fix contrast' })).toBeFocused()
})

test.describe('phone at 320 px', () => {
  test.use({ viewport: { width: 320, height: 640 }, hasTouch: true })

  test('fits, and shows both codes', async ({ page }) => {
    await page.goto('/contrast')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    for (const name of ['Text', 'Background']) {
      expect(await field(page, name).evaluate((element) => element.scrollWidth <= element.clientWidth), name).toBe(true)
    }
    await page.getByRole('button', { name: 'Apply #008576' }).tap()
    await expect(ratio(page, '4.54')).toBeVisible()
    await page.getByRole('link', { name: 'Color', exact: true }).tap()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('#008576')
  })
})
