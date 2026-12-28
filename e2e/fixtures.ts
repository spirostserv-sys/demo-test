import { test as base, expect, type Page } from '@playwright/test'

/**
 * Every test also fails on a console error, on a violation of the Content Security Policy, and on
 * any request that leaves the site. The last one backs up the promise that no data is sent away.
 */
export const test = base.extend<{ watch: void }>({
  watch: [
    async ({ page, baseURL }, use) => {
      const problems: string[] = []
      page.on('pageerror', (error) => problems.push(`Error: ${error.message}`))
      page.on('console', (message) => {
        if (message.type() === 'error') problems.push(`Console: ${message.text()}`)
      })
      page.on('request', (request) => {
        const { protocol, origin } = new URL(request.url())
        const local = protocol === 'blob:' || origin === new URL(baseURL!).origin
        if (!local) problems.push(`Request to ${request.url()}`)
        if (request.method() !== 'GET') problems.push(`${request.method()} ${request.url()}`)
      })
      await use()
      expect(problems).toEqual([])
    },
    { auto: true },
  ],
})

export { expect }

export async function fillProfile(page: Page, company: string) {
  await page.goto('/')
  await page.getByLabel('Company name').fill(company)
  await page.getByLabel('Industry sector').selectOption('digital')
  await page.getByRole('radio', { name: 'Medium' }).check()
  await page.getByRole('button', { name: 'Continue to NIS2 scope' }).click()
  await page.getByRole('button', { name: 'Continue to assessment' }).click()
}

/** Gives every question on all five pages the same answer. */
export async function answerAll(page: Page, answer: string) {
  for (;;) {
    for (const group of await page.getByRole('radiogroup').all()) {
      await group.getByRole('radio', { name: answer }).check()
    }
    const next = page.getByRole('button', { name: /^Next: / })
    if ((await next.count()) === 0) return
    await next.click()
  }
}

export async function openDemo(page: Page, lang: 'en' | 'el' = 'en') {
  await page.goto(`/?lang=${lang}`)
  await page
    .getByRole('button', { name: lang === 'en' ? 'Load demo company' : 'Δείτε παράδειγμα' })
    .click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Acme Courier')
}

/** Clicks something that downloads a file, and returns the name and the text of that file. */
export async function readDownload(page: Page, button: string) {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: button, exact: true }).click(),
  ])
  const chunks: Buffer[] = []
  for await (const chunk of await download.createReadStream()) chunks.push(chunk as Buffer)
  return { name: download.suggestedFilename(), text: Buffer.concat(chunks).toString('utf8') }
}
