import { describe, expect, it } from 'vitest'
import { DEMO_STATE } from '../data/demo'
import { DISCLAIMER } from '../data/options'
import { QUESTIONS } from '../data/questions'
import type { Answers, Notes } from '../types'
import { actionPlanToCsv, coveredAnnexAControls, csvFilename, guessDelimiter, soaToCsv } from './csv'
import { findGaps } from './scoring'
import { EMPTY_NOTE } from './storage'

const profile = DEMO_STATE.profile!
const plan = (answers: Answers, notes: Notes = {}) =>
  actionPlanToCsv(profile, answers, notes, findGaps(answers))
const records = (csv: string) => csv.split('\r\n').slice(0, -1)

describe('every CSV export', () => {
  const exports = {
    plan: plan(DEMO_STATE.answers, DEMO_STATE.notes),
    soa: soaToCsv(profile, DEMO_STATE.answers, DEMO_STATE.notes),
  }

  it.each(Object.entries(exports))('%s starts and ends with the disclaimer', (_, csv) => {
    const lines = records(csv)
    expect(DISCLAIMER).toContain('does not constitute legal advice, an audit, or proof of compliance')
    // The text contains a semicolon, so it is always quoted.
    expect(lines[0].startsWith(`"${DISCLAIMER}"`)).toBe(true)
    expect(lines.at(-1)!.startsWith(`"${DISCLAIMER}"`)).toBe(true)
  })

  it.each(Object.entries(exports))('%s names the readiness score and the NIS2 result', (_, csv) => {
    expect(records(csv)[1]).toContain('Readiness score: 48% | NIS2: Likely Important Entity')
  })

  it('can use the semicolon that Greek Excel expects', () => {
    const csv = soaToCsv(profile, DEMO_STATE.answers, DEMO_STATE.notes, ';')
    expect(csv).toContain('Control ID;Control;Domain;ISO 27001:2022 reference;')
  })

  it('never lets typed text run as a spreadsheet formula', () => {
    const csv = plan(
      { 'ACC-1': 'not-started' },
      { 'ACC-1': { ...EMPTY_NOTE, evidence: '=HYPERLINK("http://x")', owner: '@me' } },
    )
    expect(csv).toContain(`"'=HYPERLINK(""http://x"")",'@me`)
  })
})

describe('action plan CSV', () => {
  it('writes one record per gap, quoting multi-line cells', () => {
    const csv = plan({ 'ACC-1': 'not-started' })
    expect(csv).toContain('\r\nPriority,Control ID,Control gap,Domain,Status,')
    expect(csv).toContain('\r\nHigh,ACC-1,Multi-factor authentication,Access Control & Identity,')
    expect(csv).toMatch(/"1\. [^"]+\n2\. [^"]+\n3\. [^"]+",,,\r\n/)
    const gaps = findGaps(DEMO_STATE.answers)
    // Disclaimer, summary, header, gaps, disclaimer.
    expect(records(plan(DEMO_STATE.answers))).toHaveLength(gaps.length + 4)
  })
})

describe('Statement of Applicability CSV', () => {
  const notes: Notes = {
    'ACC-5': {
      justification: 'Πλήρης τηλεργασία, χωρίς γραφεία',
      evidence: 'Μίσθωση που έληξε',
      owner: 'Μαρία',
      dueDate: '2027-03-31',
    },
  }

  it('lists every question once, also those without a gap', () => {
    const csv = soaToCsv(profile, DEMO_STATE.answers, DEMO_STATE.notes)
    for (const { id } of QUESTIONS) {
      expect(csv.split(`\r\n${id},`), id).toHaveLength(2)
    }
  })

  it('writes the justification of an excluded control', () => {
    const csv = soaToCsv(profile, { ...DEMO_STATE.answers, 'ACC-5': 'not-applicable' }, notes)
    expect(csv).toContain(
      ',No,Not Applicable,"Πλήρης τηλεργασία, χωρίς γραφεία",Μίσθωση που έληξε,Μαρία,2027-03-31\r\n',
    )
  })

  it('leaves out an old justification once the control applies again', () => {
    const csv = soaToCsv(profile, { ...DEMO_STATE.answers, 'ACC-5': 'implemented' }, notes)
    expect(csv).toContain(',Yes,Implemented,,Μίσθωση που έληξε,Μαρία,2027-03-31\r\n')
  })

  it('says how much of Annex A it touches', () => {
    const count = coveredAnnexAControls().length
    expect(count).toBeLessThan(93)
    expect(soaToCsv(profile, {}, {})).toContain(`It touches ${count} of the 93 Annex A controls.`)
  })
})

describe('CSV helpers', () => {
  it('guesses the delimiter from the languages of the browser', () => {
    expect(guessDelimiter(['el-GR', 'en-US'])).toBe(';')
    expect(guessDelimiter(['en-US', 'el'])).toBe(';')
    expect(guessDelimiter(['en-GB', 'en'])).toBe(',')
  })

  it('builds a safe file name from any company name', () => {
    expect(csvFilename('Acme Courier (Demo)', 'soa')).toBe('acme-courier-demo-soa.csv')
    expect(csvFilename('Καφές & Σία', 'gap-analysis')).toBe('καφές-σία-gap-analysis.csv')
    expect(csvFilename('../..', 'gap-analysis')).toBe('company-gap-analysis.csv')
  })
})
