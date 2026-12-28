import { answerAll, expect, fillProfile, openDemo, readDownload, test } from './fixtures'

test('a company goes from its profile to an action plan', async ({ page }) => {
  await fillProfile(page, 'Example Cloud')
  await answerAll(page, 'In Progress')
  await page.getByRole('button', { name: 'View results' }).click()

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Example Cloud')
  await expect(page.getByRole('img', { name: 'Readiness score: 50%' })).toBeVisible()
  await expect(page.getByText('Likely Important Entity')).toBeVisible()
  await expect(page.getByText('24 open gaps: 0 high, 8 medium and 16 low priority.')).toBeVisible()

  const plan = await readDownload(page, 'Action plan (CSV)')
  expect(plan.name).toBe('example-cloud-gap-analysis.csv')
  expect(plan.text.startsWith('\uFEFF"Educational self-assessment tool;')).toBe(true)

  // The answers are still there after closing the page.
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Example Cloud')
})

test('"Not Applicable" needs a reason before the results open', async ({ page }) => {
  await fillProfile(page, 'Example Cloud')
  await answerAll(page, 'Implemented')
  const results = page.getByRole('button', { name: 'Results', exact: true })
  await expect(results).toBeEnabled()

  await page.getByRole('radiogroup').first().getByRole('radio', { name: 'Not Applicable' }).check()
  await expect(results).toBeDisabled()
  const reason = page.getByLabel('Why does this not apply?')
  await reason.fill('n/a')
  await expect(results).toBeDisabled()
  await reason.fill('We have no suppliers with access to our systems')
  await expect(results).toBeEnabled()
})

test('one missing critical control holds the rating below Strong', async ({ page }) => {
  await fillProfile(page, 'Example Cloud')
  await answerAll(page, 'Implemented')
  await page.getByRole('button', { name: /^Access Control/ }).click()
  await page
    .getByRole('radiogroup', { name: 'Multi-factor authentication' })
    .getByRole('radio', { name: 'Not Started' })
    .check()
  await page.getByRole('button', { name: 'View results' }).click()

  await expect(page.getByRole('img', { name: 'Readiness score: 96%' })).toBeVisible()
  await expect(page.getByText('Moderate risk')).toBeVisible()
})

test('the Statement of Applicability covers all 93 controls', async ({ page }) => {
  await openDemo(page)
  await page.getByRole('button', { name: 'Open the SoA' }).click()
  await expect(page.getByRole('combobox', { name: /^Status of A\./ })).toHaveCount(93)

  const status = page.getByLabel('Status of A.5.32', { exact: true })
  const reason = page.getByLabel('Reason for A.5.32', { exact: true })
  const progress = page.getByText(/^\d+ of 93 decided$/)
  const before = Number.parseInt((await progress.textContent())!)

  await page.getByRole('button', { name: /^To decide/ }).click()
  await status.selectOption('Not Applicable')
  await expect(page.getByText('Give a reason of at least 10 characters.')).toBeVisible()
  await expect(progress).toHaveText(`${before} of 93 decided`)
  // The row stays in the filtered list while the reason is being typed.
  await reason.pressSequentially('We only use our own texts and images')
  await expect(progress).toHaveText(`${before + 1} of 93 decided`)

  const soa = await readDownload(page, 'Export SoA (CSV)')
  expect(soa.name).toBe('acme-courier-demo-soa.csv')
  expect(soa.text).toContain('A.5.32,Intellectual property rights,Organisational controls,No,')
  expect(soa.text.match(/\r\nA\.\d\.\d+,/g)).toHaveLength(93)
})

test('a reason from the questionnaire carries over to the SoA and can be replaced', async ({
  page,
}) => {
  await openDemo(page)
  await page.getByRole('button', { name: 'Assessment', exact: true }).click()
  await page.getByRole('button', { name: /^Access Control/ }).click()
  await page
    .getByRole('radiogroup', { name: 'Physical and environmental security' })
    .getByRole('radio', { name: 'Not Applicable' })
    .check()
  await page.getByLabel('Why does this not apply?').fill('Fully remote company')
  await page.getByRole('button', { name: 'Results', exact: true }).click()
  await page.getByRole('button', { name: 'Open the SoA' }).click()

  const reason = page.getByLabel('Reason for A.7.1', { exact: true })
  await expect(reason).toHaveAttribute('placeholder', 'Fully remote company')
  expect((await readDownload(page, 'Export SoA (CSV)')).text).toMatch(
    /A\.7\.1,[^\n]*,No,Not Applicable,Fully remote company,/,
  )
  await reason.fill('No offices since 2026')
  expect((await readDownload(page, 'Export SoA (CSV)')).text).toMatch(
    /A\.7\.1,[^\n]*,No,Not Applicable,No offices since 2026,/,
  )
})

test('switching to Greek translates the page, the demo and the export', async ({ page }) => {
  await openDemo(page)
  await page.getByRole('button', { name: 'Ελληνικά' }).click()

  await expect(page.locator('html')).toHaveAttribute('lang', 'el')
  await expect(page.getByText('Πιθανώς σημαντική οντότητα')).toBeVisible()
  await expect(page.getByText('Άρθρο 15(2)(ι)')).toBeVisible()
  const soa = await readDownload(page, 'Εξαγωγή SoA (CSV)')
  expect(soa.text).toContain('Εκπαιδευτικό εργαλείο αυτοαξιολόγησης')
  expect(soa.text).toContain('Χρήση κρυπτογραφίας')

  // The choice is remembered.
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Πόσο έτοιμη είναι')
})

test('a backup brings everything back in another browser', async ({ page, browser }) => {
  await fillProfile(page, 'Example Cloud')
  await answerAll(page, 'Implemented')
  const backup = await readDownload(page, 'Save a backup')
  expect(backup.name).toMatch(/^example-cloud-backup-\d{4}-\d{2}-\d{2}\.json$/)
  const file = (text: string) => ({
    name: 'backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(text),
  })

  const other = await browser.newPage({ locale: 'en-GB' })
  await other.goto(page.url())
  const input = other.locator('input[type=file]')
  await input.setInputFiles(file('{"app":"something else"}'))
  await expect(other.getByRole('status').last()).toContainText('is not a backup of this app')
  await input.setInputFiles(file(backup.text))
  await expect(other.getByRole('status').last()).toHaveText('Backup restored.')
  await expect(other.getByRole('button', { name: 'View results' })).toBeVisible()

  // With data already there, the app asks first.
  await input.setInputFiles(file(backup.text.replace('Example Cloud', 'Second Company')))
  await expect(other.getByText('Replace everything here with the backup of Second')).toBeVisible()
  await other.getByRole('button', { name: 'Cancel' }).click()
  await other.getByRole('button', { name: 'View results' }).click()
  await expect(other.getByRole('heading', { level: 1 })).toHaveText('Example Cloud')
  await other.close()
})

test('text from a company name or backup is never treated as code', async ({ page }) => {
  const name = '<img src=x onerror=alert(1)>'
  await fillProfile(page, name)
  await answerAll(page, 'Implemented')
  await page.getByRole('button', { name: 'View results' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(name)
  await expect(page.locator('main img:not([role])')).toHaveCount(0)
})
