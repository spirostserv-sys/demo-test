import { describe, expect, it } from 'vitest'
import { demoState } from '../data/demo'
import { CONTROLS } from '../data/controls'
import { TRANSLATIONS } from '../i18n'
import type { AssessmentState } from '../types'
import { actionPlanToCsv, guessDelimiter, soaToCsv, type Delimiter, type Report } from './csv'
import { filename } from './download'
import { assess } from './scoring'
import { EMPTY_NOTE } from './storage'

const { en, el } = TRANSLATIONS
const demo = demoState('en')

const report = (patch: Partial<AssessmentState> = {}): Report => {
  const { profile, answers, notes, controls } = { ...demo, ...patch }
  return { profile: profile!, answers, notes, controls }
}
const plan = (patch?: Partial<AssessmentState>) => actionPlanToCsv(report(patch), en, ',')
const soa = (patch?: Partial<AssessmentState>, delimiter: Delimiter = ',') =>
  soaToCsv(report(patch), en, delimiter)
const records = (csv: string) => csv.split('\r\n').slice(0, -1)
const row = (csv: string, id: string) => records(csv).find((line) => line.startsWith(`${id},`))

describe('every CSV export', () => {
  const exports = [
    ['English plan', plan(), en.t.disclaimer],
    ['English SoA', soa(), en.t.disclaimer],
    ['Greek plan', actionPlanToCsv(report(), el, ';'), el.t.disclaimer],
    ['Greek SoA', soaToCsv(report(), el, ';'), el.t.disclaimer],
  ]

  it.each(exports)('%s starts and ends with the disclaimer', (_, csv, disclaimer) => {
    const lines = records(csv)
    expect(lines[0].replace(/^"/, '').startsWith(disclaimer)).toBe(true)
    expect(lines.at(-1)!.replace(/^"/, '').startsWith(disclaimer)).toBe(true)
  })

  it('says what the tool is not', () => {
    expect(en.t.disclaimer).toContain(
      'does not constitute legal advice, an audit, or proof of compliance',
    )
    expect(el.t.disclaimer).toContain('Δεν αποτελεί νομική συμβουλή, έλεγχο ή απόδειξη συμμόρφωσης')
  })

  it.each([plan(), soa()])('names the readiness score and the NIS2 result', (csv) => {
    expect(records(csv)[1]).toContain('Readiness score: 48% | NIS2: Likely Important Entity')
  })

  it('can use the semicolon that Greek Excel expects', () => {
    expect(soa({}, ';')).toContain('Control ID;Control;Theme;Applicable;Status;')
  })

  it('adds the article of Greek law only in Greek', () => {
    const csv = actionPlanToCsv(report({ answers: { 'ACC-1': 'not-started' } }), el, ';')
    expect(csv).toContain('Αναφορά NIS2;ν. 5160/2024;')
    expect(csv).toContain(';Άρθρο 21(2)(ι);Άρθρο 15(2)(ι);')
    expect(plan()).not.toContain('5160')
  })

  it('never lets typed text run as a spreadsheet formula', () => {
    const csv = plan({
      answers: { 'ACC-1': 'not-started' },
      notes: { 'ACC-1': { ...EMPTY_NOTE, evidence: '=HYPERLINK("http://x")', owner: '@me' } },
    })
    expect(csv).toContain(`"'=HYPERLINK(""http://x"")",'@me`)
    const excluded = soa({
      controls: { 'A.5.32': { status: 'not-applicable', reason: '=1+1 and more text' } },
    })
    expect(excluded).toContain(",'=1+1 and more text,")
  })
})

describe('action plan CSV', () => {
  it('writes one record per gap, quoting multi-line cells', () => {
    const csv = plan({ answers: { 'ACC-1': 'not-started' }, notes: {} })
    expect(csv).toContain('\r\nPriority,Control ID,Control gap,Domain,Status,')
    expect(csv).toContain('\r\nHigh,ACC-1,Multi-factor authentication,Access Control & Identity,')
    expect(csv).toMatch(/"1\. [^"]+\n2\. [^"]+\n3\. [^"]+",,,\r\n/)
    // Disclaimer, summary, header, gaps, disclaimer.
    expect(records(plan())).toHaveLength(assess(demo.answers).gaps.length + 4)
  })
})

describe('Statement of Applicability CSV', () => {
  const notes = {
    'ACC-5': {
      justification: 'Πλήρης τηλεργασία, χωρίς γραφεία',
      evidence: 'Μίσθωση που έληξε',
      owner: 'Υπεύθυνος IT',
      dueDate: '2027-03-31',
    },
  }

  it('has exactly one row for each of the 93 controls, also without answers', () => {
    for (const csv of [soa(), soa({ answers: {}, notes: {}, controls: {} })]) {
      const ids = records(csv).slice(4, -1).map((line) => line.split(',')[0])
      expect(ids).toEqual(CONTROLS)
    }
  })

  it('writes the reason of an excluded control, but not its old evidence', () => {
    const csv = soa({ answers: { ...demo.answers, 'ACC-5': 'not-applicable' }, notes })
    expect(row(csv, 'A.7.1')).toMatch(
      /,No,Not Applicable,"Πλήρης τηλεργασία, χωρίς γραφεία",.*,ACC-5,,,$/,
    )
  })

  it('takes evidence, owner and due date from the questionnaire', () => {
    const csv = soa({ answers: { ...demo.answers, 'ACC-5': 'implemented' }, notes })
    expect(row(csv, 'A.7.1')).toMatch(/,Yes,Implemented,.*,Μίσθωση που έληξε,Υπεύθυνος IT,2027-03-31$/)
    expect(row(csv, 'A.7.1')).not.toContain('τηλεργασία')
  })

  it('never presents an open control as decided', () => {
    const csv = soa({ controls: { 'A.5.32': { status: 'not-applicable', reason: 'n/a' } } })
    expect(row(csv, 'A.5.32')).toContain(',To decide,Not Applicable,n/a,')
    expect(row(csv, 'A.5.33')).toContain(',To decide,,,')
  })

  it('gives the NIS2 link as reason when the visitor wrote none', () => {
    expect(row(soa(), 'A.8.24')).toContain('Supports NIS2 Art. 21(2)(h)')
  })

  it('says how many controls have a decision', () => {
    expect(records(soa({ answers: {}, controls: {} }))[2]).toContain('0 of 93 Annex A controls decided')
  })
})

describe('file helpers', () => {
  it('guesses the delimiter from the languages of the browser', () => {
    expect(guessDelimiter(['el-GR', 'en-US'])).toBe(';')
    expect(guessDelimiter(['en-US', 'el'])).toBe(';')
    expect(guessDelimiter(['en-GB', 'en'])).toBe(',')
  })

  it('builds a safe file name from any company name', () => {
    expect(filename('Acme Courier (Demo)', 'soa.csv')).toBe('acme-courier-demo-soa.csv')
    expect(filename('Καφές & Σία', 'gap-analysis.csv')).toBe('καφές-σία-gap-analysis.csv')
    expect(filename('../..', 'gap-analysis.csv')).toBe('company-gap-analysis.csv')
  })
})
