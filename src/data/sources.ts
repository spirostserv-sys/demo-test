/**
 * When the legal content was last compared with its sources. Change this only after doing so.
 * The app shows the date, and warns its visitors once it is too old.
 */
export const CONTENT_CHECKED = '2026-12-28'

const VALID_MONTHS = 12

/** Laws and standards change. After a year without a check, the content may be out of date. */
export function isContentStale(today = new Date()): boolean {
  const limit = new Date(`${CONTENT_CHECKED}T00:00`)
  limit.setMonth(limit.getMonth() + VALID_MONTHS)
  return today > limit
}

export type SourceId = 'nis2' | 'sme' | 'iso' | 'enisa' | 'law' | 'decision' | 'authority'

/** Names and versions are in `src/i18n`. */
export const SOURCES: { id: SourceId; url?: string }[] = [
  { id: 'nis2', url: 'https://eur-lex.europa.eu/eli/dir/2022/2555/oj' },
  { id: 'sme', url: 'https://eur-lex.europa.eu/eli/reco/2003/361/oj' },
  { id: 'iso', url: 'https://www.iso.org/standard/27001' },
  {
    id: 'enisa',
    url: 'https://www.enisa.europa.eu/publications/nis2-technical-implementation-guidance',
  },
  // Cited by its Government Gazette number.
  { id: 'law' },
  { id: 'decision', url: 'https://cyber.gov.gr/wp-content/uploads/2025/05/20250202186.pdf' },
  {
    id: 'authority',
    url: 'https://cyber.gov.gr/ergaleio-aytoaxiologisis-kyvernoasfaleias-tis-eak-pleon-kai-se-diadiktyaki-efarmogi/',
  },
]

export const REPOSITORY = 'https://github.com/spirostserv-sys/demo-test'
