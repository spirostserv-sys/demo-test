import { ANSWERS, PRIORITIES } from '../data/options'
import type { Gap } from './scoring'

const HEADER = [
  'Priority',
  'Control ID',
  'Control gap',
  'Domain',
  'Status',
  'NIS2 reference',
  'ISO 27001:2022 reference',
  'Remediation steps',
]

function escapeCell(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value
}

/** RFC 4180 CSV: comma-separated, CRLF line endings, quotes doubled. */
export function actionPlanToCsv(gaps: Gap[]): string {
  const rows = gaps.map(({ question, domain, answer, priority }) => [
    PRIORITIES[priority],
    question.id,
    question.title,
    domain.name,
    ANSWERS[answer].label,
    question.nis2.join('; '),
    question.iso.join('; '),
    question.remediation.map((step, index) => `${index + 1}. ${step}`).join('\n'),
  ])
  return [HEADER, ...rows].map((row) => row.map(escapeCell).join(',')).join('\r\n') + '\r\n'
}

/** Keeps letters and digits of any alphabet, so non-Latin company names survive. */
export function actionPlanFilename(companyName: string): string {
  const slug = companyName
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '')
  return `${slug || 'company'}-gap-analysis.csv`
}

export function downloadActionPlan(companyName: string, gaps: Gap[]): void {
  // The byte order mark makes Excel read the file as UTF-8.
  const blob = new Blob(['\uFEFF', actionPlanToCsv(gaps)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = actionPlanFilename(companyName)
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
