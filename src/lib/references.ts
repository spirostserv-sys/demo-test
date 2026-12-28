import type { Language } from '../types'

const GREEK_LETTERS: Record<string, string> = {
  a: 'α',
  b: 'β',
  c: 'γ',
  d: 'δ',
  e: 'ε',
  f: 'στ',
  g: 'ζ',
  h: 'η',
  i: 'θ',
  j: 'ι',
}

/** Greek law numbers the sub-points of a point in its own way: (α)(αα) instead of (a)(i). */
const GREEK_SUBPOINTS: Record<string, string> = { i: 'αα', ii: 'αβ', iii: 'αγ' }

/** Article of Directive (EU) 2022/2555 -> article of Greek Law 5160/2024. Paragraphs are the same. */
const LAW_ARTICLES: Record<string, string> = {
  '2': '3',
  '3': '4',
  '20': '14',
  '21': '15',
  '23': '16',
}

function toGreek(reference: string, subpoint: (roman: string) => string): string {
  return reference
    .replace('Art. ', 'Άρθρο ')
    .replace(' to ', ' έως ')
    .replace(/\(([a-j])\)(?:\((i+)\))?/g, (_, letter: string, roman?: string) =>
      roman
        ? `(${GREEK_LETTERS[letter]})(${subpoint(roman)})`
        : `(${GREEK_LETTERS[letter]})`,
    )
}

/** Writes "Art. 21(2)(j)" the way the Greek text of the Directive does: "Άρθρο 21(2)(ι)". */
export function formatArticle(reference: string, lang: Language): string {
  return lang === 'el' ? toGreek(reference, (roman) => roman) : reference
}

/** The matching provision of Greek Law 5160/2024, such as "Άρθρο 15(2)(ι)". */
export function greekLawArticle(reference: string): string {
  const [, article, rest] = /^Art\. (\d+)(.*)$/.exec(reference) ?? []
  const law = LAW_ARTICLES[article]
  if (!law) throw new Error(`No article of Law 5160/2024 for "${reference}"`)
  return toGreek(`Art. ${law}${rest}`, (roman) => GREEK_SUBPOINTS[roman])
}

export function formatIso(reference: string, lang: Language): string {
  return lang === 'el' ? reference.replace('Clause ', 'Ενότητα ') : reference
}
