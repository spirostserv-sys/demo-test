import { CONTROLS } from '../data/controls'
import { ANSWERS } from '../data/options'
import { DOMAINS, QUESTIONS } from '../data/questions'
import { COMPANY_SIZES, FINANCIALS, SECTORS, SPECIAL_CASES } from '../data/sectors'
import { LANGUAGES } from '../i18n'
import type {
  Answer,
  Answers,
  AssessmentState,
  ControlEntries,
  Financials,
  Language,
  Note,
  Notes,
  Profile,
  Sector,
  Snapshot,
  View,
} from '../types'
import { MAX_SNAPSHOTS } from './history'
import { isComplete } from './scoring'

const STATE_KEY = 'nis2-readiness:assessment'
const THEME_KEY = 'nis2-readiness:theme'
const LANGUAGE_KEY = 'nis2-readiness:language'

export const EMPTY_STATE: AssessmentState = {
  profile: null,
  answers: {},
  notes: {},
  controls: {},
  history: [],
  view: 'profile',
  domainIndex: 0,
}

export const EMPTY_NOTE: Note = { justification: '', evidence: '', owner: '', dueDate: '' }

/** Also enforced by the input fields. */
export const MAX_NOTE_LENGTH = 500
export const MAX_NAME_LENGTH = 80

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** The value itself if it is one of the allowed ones, otherwise the fallback. */
function oneOf<T extends string, F>(allowed: readonly T[], value: unknown, fallback: F): T | F {
  return allowed.includes(value as T) ? (value as T) : fallback
}

const text = (value: unknown, maxLength = MAX_NOTE_LENGTH) =>
  typeof value === 'string' ? value.slice(0, maxLength) : ''

function isDate(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(value))
  )
}

const isKnownSector = (value: unknown): value is Sector =>
  typeof value === 'string' && Object.hasOwn(SECTORS, value)

function parseProfile(value: unknown): Profile | null {
  if (!isRecord(value)) return null
  const companyName = text(value.companyName, MAX_NAME_LENGTH).trim()
  const size = oneOf(COMPANY_SIZES, value.size, null)
  if (!companyName || !size || typeof value.sector !== 'string') return null
  const special = Array.isArray(value.special) ? value.special : []
  return {
    companyName,
    sector: isKnownSector(value.sector) ? value.sector : 'other',
    size,
    financials: oneOf(FINANCIALS, value.financials, 'unknown' satisfies Financials),
    special: SPECIAL_CASES.filter((item) => special.includes(item)),
  }
}

function parseNotes(value: unknown): Notes {
  if (!isRecord(value)) return {}
  const notes: Notes = {}
  for (const { id } of QUESTIONS) {
    const raw = value[id]
    if (!isRecord(raw)) continue
    notes[id] = {
      justification: text(raw.justification),
      evidence: text(raw.evidence),
      owner: text(raw.owner, MAX_NAME_LENGTH),
      dueDate: isDate(raw.dueDate) ? raw.dueDate : '',
    }
  }
  return notes
}

function parseAnswers(value: unknown): Answers {
  if (!isRecord(value)) return {}
  const answers: Answers = {}
  for (const { id } of QUESTIONS) {
    const answer = oneOf<Answer, null>(ANSWERS, value[id], null)
    if (answer) answers[id] = answer
  }
  return answers
}

function parseControls(value: unknown): ControlEntries {
  if (!isRecord(value)) return {}
  const controls: ControlEntries = {}
  for (const id of CONTROLS) {
    const raw = value[id]
    if (!isRecord(raw)) continue
    const status = oneOf<Answer, null>(ANSWERS, raw.status, null)
    const reason = text(raw.reason)
    if (status || reason) controls[id] = { status, reason }
  }
  return controls
}

function parseHistory(value: unknown): Snapshot[] {
  if (!Array.isArray(value)) return []
  const isCount = (number: unknown, max: number): number is number =>
    Number.isInteger(number) && (number as number) >= 0 && (number as number) <= max
  const byDate = new Map<string, Snapshot>()
  for (const raw of value) {
    if (!isRecord(raw)) continue
    const { date, percent, gaps, highGaps } = raw
    if (!isDate(date) || !isCount(percent, 100)) continue
    if (!isCount(gaps, QUESTIONS.length) || !isCount(highGaps, gaps)) continue
    byDate.set(date, { date, percent, gaps, highGaps })
  }
  return [...byDate.values()]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-MAX_SNAPSHOTS)
}

/**
 * Rebuilds a valid state from localStorage or a backup file. The data may be damaged, edited by
 * hand or written by an older version, so only known values are copied over.
 */
export function parseState(json: string | null): AssessmentState {
  if (!json) return EMPTY_STATE
  let raw: unknown
  try {
    raw = JSON.parse(json)
  } catch {
    return EMPTY_STATE
  }
  if (!isRecord(raw)) return EMPTY_STATE

  const profile = parseProfile(raw.profile)
  if (!profile) return EMPTY_STATE

  const answers = parseAnswers(raw.answers)
  const notes = parseNotes(raw.notes)
  const controls = parseControls(raw.controls)
  const history = parseHistory(raw.history)
  let view: View = 'profile'
  // An older version had other sectors. Then the profile opens first, so a new one can be chosen.
  if (isRecord(raw.profile) && isKnownSector(raw.profile.sector)) {
    if (raw.view === 'scope') view = 'scope'
    if (raw.view === 'assessment') view = 'assessment'
    if (raw.view === 'results' || raw.view === 'soa') {
      view = isComplete(answers, notes) ? raw.view : 'assessment'
    }
  }

  const index = raw.domainIndex
  const domainIndex =
    typeof index === 'number' && Number.isInteger(index) && index >= 0 && index < DOMAINS.length
      ? index
      : 0

  return { profile, answers, notes, controls, history, view, domainIndex }
}

// localStorage throws when the browser blocks it (strict privacy settings, some embedded frames).
// The app then still works, but only for the current visit.
function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    // Nothing useful to do: see the note above.
  }
}

export function loadState(): AssessmentState {
  return parseState(read(STATE_KEY))
}

export function saveState(state: AssessmentState): void {
  write(STATE_KEY, state.profile ? JSON.stringify(state) : null)
}

export type Theme = 'dark' | 'light'

export function loadTheme(): Theme {
  return read(THEME_KEY) === 'light' ? 'light' : 'dark'
}

export function saveTheme(theme: Theme): void {
  write(THEME_KEY, theme)
}

const isLanguage = (value: string | null): value is Language => LANGUAGES.includes(value as Language)

/** A link with ?lang=el wins, then the last choice, then the languages of the browser. */
export function loadLanguage(search: string, browserLanguages: readonly string[]): Language {
  const candidates = [
    new URLSearchParams(search).get('lang'),
    read(LANGUAGE_KEY),
    ...browserLanguages.map((language) => language.slice(0, 2).toLowerCase()),
  ]
  return candidates.find(isLanguage) ?? 'en'
}

export function saveLanguage(language: Language): void {
  write(LANGUAGE_KEY, language)
}
