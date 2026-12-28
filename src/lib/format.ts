import type { Language } from '../types'

const LOCALES: Record<Language, string> = { en: 'en-GB', el: 'el-GR' }

/** Accepts a date or an ISO date string such as 2027-03-31. */
export function formatDate(
  date: Date | string,
  lang: Language,
  month: 'long' | 'short' = 'long',
): string {
  // Without a time, a string would be read as midnight UTC and could show the day before.
  const value = typeof date === 'string' ? new Date(`${date}T00:00`) : date
  return value.toLocaleDateString(LOCALES[lang], { day: 'numeric', month, year: 'numeric' })
}

/** Today in the visitor's own time zone, as YYYY-MM-DD. */
export function isoToday(now = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}
