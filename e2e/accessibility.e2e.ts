import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { expect, openDemo, test } from './fixtures'

async function check(page: Page, screen: string) {
  // A colour that is still fading in would be measured halfway.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForTimeout(200)
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  const found = violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)
  expect.soft(found, `${screen}: accessibility`).toEqual([])

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect.soft(overflow, `${screen}: sideways scrolling`).toBeLessThanOrEqual(0)
}

const SCREENS = {
  en: { steps: ['Company', 'Scope', 'Assessment', 'Results'], soa: 'Open the SoA' },
  el: { steps: ['Εταιρεία', 'Πεδίο', 'Αξιολόγηση', 'Έκθεση'], soa: 'Άνοιγμα SoA' },
}

for (const lang of ['en', 'el'] as const) {
  for (const theme of ['dark', 'light'] as const) {
    test(`every screen meets WCAG 2.2 AA checks (${lang}, ${theme})`, async ({ page }) => {
      await page.addInitScript(
        (value) => localStorage.setItem('nis2-readiness:theme', value),
        theme,
      )
      await openDemo(page, lang)
      const { steps, soa } = SCREENS[lang]
      for (const step of steps) {
        await page.getByRole('button', { name: step, exact: true }).click()
        await check(page, step)
      }
      await page.getByRole('button', { name: soa }).click()
      await check(page, soa)
    })
  }
}

test('the smallest phones need no sideways scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  for (const lang of ['en', 'el'] as const) {
    await openDemo(page, lang)
    for (const step of SCREENS[lang].steps) {
      await page.getByRole('button', { name: step, exact: true }).click()
      const width = await page.evaluate(() => document.documentElement.scrollWidth)
      expect.soft(width, `${lang}: ${step}`).toBeLessThanOrEqual(320)
    }
  }
})
