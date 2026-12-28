import { CONTROLS, themeOf } from '../data/controls'
import type { Translation } from '../i18n'
import type { Answers, AssessmentState, Notes, Profile } from '../types'
import { formatArticle, formatIso, greekLawArticle } from './references'
import { checkScope } from './scope'
import { assess } from './scoring'
import { buildSoa, type ControlDecision } from './soa'

/** Excel splits columns by the list separator of the computer's regional settings. */
export type Delimiter = ',' | ';'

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

/** A finished assessment, as shown in the report. */
export type Report = Pick<AssessmentState, 'answers' | 'notes' | 'controls'> & { profile: Profile }

/** Every file opens and closes with the disclaimer, so a single copied page still shows it. */
function toReport({ profile, answers }: Report, i18n: Translation, delimiter: Delimiter, rows: string[][]) {
  const { t } = i18n
  const { percent } = assess(answers)
  const summary = [
    profile.companyName,
    `${t.csv.score}: ${percent === null ? t.report.none : `${percent}%`}`,
    `NIS2: ${t.scope.status[checkScope(profile).status]}`,
    t.csv.exported(new Date().toISOString().slice(0, 10)),
  ].join(' | ')
  return toCsv([[t.disclaimer], [summary], ...rows, [t.disclaimer]], delimiter)
}

/** The NIS2 column, followed by the Greek law when the report is in Greek. */
function legalCells(articles: string[], { lang, t }: Translation): string[] {
  const nis2 = articles.map((article) => formatArticle(article, lang)).join('; ')
  return t.greek ? [nis2, articles.map(greekLawArticle).join('; ')] : [nis2]
}

const legalHeader = ({ t }: Translation) => (t.greek ? [t.csv.nis2, t.greek.law] : [t.csv.nis2])

export function actionPlanToCsv(report: Report, i18n: Translation, delimiter: Delimiter): string {
  const { lang, t } = i18n
  const header = [
    t.csv.priority,
    t.csv.controlId,
    t.csv.gap,
    t.csv.domain,
    t.csv.status,
    ...legalHeader(i18n),
    t.csv.iso,
    t.csv.steps,
    t.csv.evidence,
    t.csv.owner,
    t.csv.dueDate,
  ]
  const rows = assess(report.answers).gaps.map(({ question, answer, priority }) => {
    const { title, steps } = t.questions[question.id]
    const note = report.notes[question.id]
    return [
      t.priorities[priority],
      question.id,
      title,
      t.domains[question.domain].name,
      t.answers[answer],
      ...legalCells(question.nis2, i18n),
      question.iso.map((ref) => formatIso(ref, lang)).join('; '),
      steps.map((step, index) => `${index + 1}. ${step}`).join('\n'),
      note?.evidence ?? '',
      note?.owner ?? '',
      note?.dueDate ?? '',
    ]
  })
  return toReport(report, i18n, delimiter, [header, ...rows])
}

/** What the export says about why a control is in or out. */
function justification(control: ControlDecision, { lang, t }: Translation): string {
  if (control.reason.trim()) return control.reason
  if (!control.decided || control.nis2.length === 0) return ''
  return t.soa.nis2Reason(control.nis2.map((article) => formatArticle(article, lang)).join(', '))
}

function applicable({ decided, status }: ControlDecision, { t }: Translation): string {
  if (!decided) return t.soa.toDecide
  return status === 'not-applicable' ? t.csv.no : t.csv.yes
}

/** Details that the questionnaire holds for a control. Several questions can touch the same one. */
function details({ questions }: ControlDecision, answers: Answers, notes: Notes): string[] {
  const related = questions
    .filter(({ id }) => answers[id] !== 'not-applicable')
    .map(({ id }) => notes[id])
  const texts = (field: 'evidence' | 'owner') => [
    ...new Set(related.map((note) => note?.[field].trim()).filter(Boolean)),
  ]
  // ISO dates sort as text, so the first one is the earliest.
  const [dueDate = ''] = related.map((note) => note?.dueDate).filter(Boolean).sort()
  return [texts('evidence').join('; '), texts('owner').join('; '), dueDate]
}

/** A Statement of Applicability with a row for each of the 93 Annex A controls. */
export function soaToCsv(report: Report, i18n: Translation, delimiter: Delimiter): string {
  const { t } = i18n
  const { answers, notes, controls } = report
  const soa = buildSoa(answers, notes, controls)
  const header = [
    t.csv.controlId,
    t.csv.control,
    t.csv.theme,
    t.csv.applicable,
    t.csv.status,
    t.csv.justification,
    ...legalHeader(i18n),
    t.csv.questions,
    t.csv.evidence,
    t.csv.owner,
    t.csv.dueDate,
  ]
  const rows = soa.map((control) => [
    control.id,
    t.controls[control.id],
    t.soa.themes[themeOf(control.id)],
    applicable(control, i18n),
    control.status ? t.answers[control.status] : '',
    justification(control, i18n),
    ...legalCells(control.nis2, i18n),
    control.questions.map(({ id }) => id).join('; '),
    ...details(control, answers, notes),
  ])
  const decided = soa.filter((control) => control.decided).length
  return toReport(report, i18n, delimiter, [
    [t.csv.draft(decided, CONTROLS.length)],
    header,
    ...rows,
  ])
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
