import type { QuestionId } from '../types'
import { articlesForPoint, ENISA_POINTS } from './enisa'
import { QUESTIONS } from './questions'

/**
 * References that ENISA's table does not list for the same points, with the reason why they stay.
 * Anything else that differs from the table fails the test in `mapping.test.ts`.
 */
export const DOCUMENTED_DIFFERENCES: Partial<Record<QuestionId, Record<string, string>>> = {
  'GOV-1': {
    'Clause 5.1':
      'Clause 5.1 is about leadership and commitment. ENISA lists the neighbouring Clause 5.2 and A.5.4.',
  },
}

/** Duties of the Directive that the Regulation, and therefore ENISA's table, does not cover. */
export const OUTSIDE_REGULATION = /^Art\. (20|21\(1\)|21\(3\)|23)/

/** "Clause 6.1.3 d)" belongs to "Clause 6.1.3", which is how the table writes it. */
const withoutLetter = (reference: string) => reference.replace(/ [a-z]\)$/, '')

/** Compares each question with ENISA's table and returns what is neither in it nor documented. */
export function unexplainedDifferences(): string[] {
  return QUESTIONS.filter(({ enisa }) => enisa.length > 0).flatMap(({ id, nis2, iso, enisa }) => {
    const articles = enisa.flatMap(articlesForPoint)
    const references = enisa.flatMap((point) => ENISA_POINTS[point].iso)
    const documented = Object.keys(DOCUMENTED_DIFFERENCES[id] ?? {})
    return [
      ...nis2.filter((ref) => !articles.includes(ref) && !OUTSIDE_REGULATION.test(ref)),
      ...iso.filter((ref) => !references.includes(withoutLetter(ref)) && !documented.includes(ref)),
    ].map((ref) => `${id}: ${ref}`)
  })
}
