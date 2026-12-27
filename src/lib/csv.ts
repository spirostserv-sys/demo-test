import { ANSWERS, DISCLAIMER, PRIORITIES } from '../data/options'
import { DOMAINS, QUESTIONS } from '../data/questions'
import type { Answers, Notes, Profile } from '../types'
import { checkScope, SCOPE_LABELS } from './scope'
import { assess, questionsIn, type Gap } from './scoring'

/** Excel splits columns by the list separator of the computer's regional settings. */
export type Delimiter = ',' | ';'

/** The number of controls in Annex A of ISO/IEC 27001:2022. */
export const ANNEX_A_CONTROLS = 93

const PLAN_HEADER = [
  'Priority',
  'Control ID',
  'Control gap',
  'Domain',
  'Status',
  'NIS2 reference',
  'ISO 27001:2022 reference',
  'Remediation steps',
  'Evidence / notes',
  'Owner',
  'Target due date',
]

const SOA_HEADER = [
  'Control ID',
  'Control',
  'Domain',
  'ISO 27001:2022 reference',
  'NIS2 reference',
  'Applicable',
  'Status',
  'Justification if not applicable',
  'Evidence / notes',
  'Owner',
  'Target due date',
]

/**
 * Text that starts like a formula is prefixed with an apostrophe, so that a spreadsheet shows it
 * instead of running it. Cells can hold whatever a user typed.
 */
function escapeCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return /[",;\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe
}

/** RFC 4180 with a choice of delimiter: CRLF line endings, quotes doubled, equal row lengths. */
function toCsv(rows: string[][], delimiter: Delimiter): string {
  const width = Math.max(...rows.map((row) => row.length))
  return rows
    .map((row) =>
      Array.from({ length: width }, (_, index) => escapeCell(row[index] ?? '')).join(delimiter),
    )
    .map((line) => `${line}\r\n`)
    .join('')
}

function summary(profile: Profile, answers: Answers): string {
  const { percent } = assess(answers)
  const score = percent === null ? 'N/A' : `${percent}%`
  const date = new Date().toISOString().slice(0, 10)
  return `${profile.companyName} | Readiness score: ${score} | NIS2: ${SCOPE_LABELS[checkScope(profile).status]} | Exported ${date}`
}

export function actionPlanToCsv(
  profile: Profile,
  answers: Answers,
  notes: Notes,
  gaps: Gap[],
  delimiter: Delimiter = ',',
): string {
  const rows = gaps.map(({ question, domain, answer, priority }) => {
    const note = notes[question.id]
    return [
      PRIORITIES[priority],
      question.id,
      question.title,
      domain.name,
      ANSWERS[answer].label,
      question.nis2.join('; '),
      question.iso.join('; '),
      question.remediation.map((step, index) => `${index + 1}. ${step}`).join('\n'),
      note?.evidence ?? '',
      note?.owner ?? '',
      note?.dueDate ?? '',
    ]
  })
  return toCsv(
    [[DISCLAIMER], [summary(profile, answers)], PLAN_HEADER, ...rows, [DISCLAIMER]],
    delimiter,
  )
}

/** Annex A controls that at least one question refers to. */
export function coveredAnnexAControls(): string[] {
  return [...new Set(QUESTIONS.flatMap(({ iso }) => iso.filter((ref) => ref.startsWith('A.'))))]
}

/** Every question in the form of a Statement of Applicability, as a first draft of the real one. */
export function soaToCsv(
  profile: Profile,
  answers: Answers,
  notes: Notes,
  delimiter: Delimiter = ',',
): string {
  const rows = DOMAINS.flatMap((domain) =>
    questionsIn(domain).map((question) => {
      const answer = answers[question.id]
      const excluded = answer === 'not-applicable'
      const note = notes[question.id]
      return [
        question.id,
        question.title,
        domain.name,
        question.iso.join('; '),
        question.nis2.join('; ') || 'ISO 27001 only',
        excluded ? 'No' : 'Yes',
        answer ? ANSWERS[answer].label : 'Unanswered',
        excluded ? (note?.justification ?? '') : '',
        note?.evidence ?? '',
        note?.owner ?? '',
        note?.dueDate ?? '',
      ]
    }),
  )
  const draft = `Draft Statement of Applicability. It touches ${coveredAnnexAControls().length} of the ${ANNEX_A_CONTROLS} Annex A controls. A full one must cover all ${ANNEX_A_CONTROLS}.`
  return toCsv(
    [[DISCLAIMER], [summary(profile, answers)], [draft], SOA_HEADER, ...rows, [DISCLAIMER]],
    delimiter,
  )
}

/**
 * Regions that write 1,5 instead of 1.5 use the semicolon as list separator. The browser cannot
 * read the regional settings themselves, so its languages are the best available hint.
 */
export function guessDelimiter(languages: readonly string[]): Delimiter {
  return languages.some((language) => new Intl.NumberFormat(language).format(1.5).includes(','))
    ? ';'
    : ','
}

/** Keeps letters and digits of any alphabet, so non-Latin company names survive. */
export function csvFilename(companyName: string, kind: 'gap-analysis' | 'soa'): string {
  const slug = companyName
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '')
  return `${slug || 'company'}-${kind}.csv`
}

export function downloadCsv(filename: string, csv: string): void {
  // The byte order mark makes Excel read the file as UTF-8, which Greek text needs.
  const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
