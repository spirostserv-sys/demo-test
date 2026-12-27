import { ANSWERS } from '../data/options'
import { DOMAINS, QUESTIONS } from '../data/questions'
import { COMPANY_SIZES, FINANCIALS, SECTORS, SPECIAL_CASES } from '../data/sectors'
import type { Answers, AssessmentState, Note, Notes, Profile, SpecialCase, View } from '../types'
import { isComplete } from './scoring'

const STATE_KEY = 'nis2-readiness:assessment'
const THEME_KEY = 'nis2-readiness:theme'

export const EMPTY_STATE: AssessmentState = {
  profile: null,
  answers: {},
  notes: {},
  view: 'profile',
  domainIndex: 0,
}

export const EMPTY_NOTE: Note = { justification: '', evidence: '', owner: '', dueDate: '' }

/** Also enforced by the input fields. */
export const MAX_NOTE_LENGTH = 500

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function parseProfile(value: unknown): Profile | null {
  if (!isRecord(value)) return null
  const { companyName, sector, size, financials, special } = value
  if (typeof companyName !== 'string' || !companyName.trim()) return null
  if (typeof sector !== 'string') return null
  if (typeof size !== 'string' || !Object.hasOwn(COMPANY_SIZES, size)) return null
  return {
    companyName,
    sector: isKnownSector(sector) ? sector : 'other',
    size,
    financials:
      typeof financials === 'string' && Object.hasOwn(FINANCIALS, financials)
        ? financials
        : 'unknown',
    special: Array.isArray(special)
      ? (Object.keys(SPECIAL_CASES) as SpecialCase[]).filter((item) => special.includes(item))
      : [],
  } as Profile
}

function isKnownSector(sector: unknown): boolean {
  return typeof sector === 'string' && Object.hasOwn(SECTORS, sector)
}

function parseNotes(value: unknown): Notes {
  if (!isRecord(value)) return {}
  const text = (field: unknown) =>
    typeof field === 'string' ? field.slice(0, MAX_NOTE_LENGTH) : ''
  const notes: Notes = {}
  for (const { id } of QUESTIONS) {
    const raw = value[id]
    if (!isRecord(raw)) continue
    const dueDate = text(raw.dueDate)
    notes[id] = {
      justification: text(raw.justification),
      evidence: text(raw.evidence),
      owner: text(raw.owner),
      dueDate: /^\d{4}-\d{2}-\d{2}$/.test(dueDate) ? dueDate : '',
    }
  }
  return notes
}

function parseAnswers(value: unknown): Answers {
  if (!isRecord(value)) return {}
  const answers: Answers = {}
  for (const { id } of QUESTIONS) {
    const answer = value[id]
    if (typeof answer === 'string' && Object.hasOwn(ANSWERS, answer)) {
      answers[id] = answer as Answers[string]
    }
  }
  return answers
}

/**
 * Rebuilds a valid state from whatever is in localStorage. Saved data may be damaged or come from
 * an older version, so unknown values are dropped instead of trusted.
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
  let view: View = 'profile'
  // An older version had other sectors. Then the profile opens first, so a new one can be chosen.
  if (isRecord(raw.profile) && isKnownSector(raw.profile.sector)) {
    if (raw.view === 'scope') view = 'scope'
    if (raw.view === 'assessment') view = 'assessment'
    if (raw.view === 'results') view = isComplete(answers, notes) ? 'results' : 'assessment'
  }

  const index = raw.domainIndex
  const domainIndex =
    typeof index === 'number' && Number.isInteger(index) && index >= 0 && index < DOMAINS.length
      ? index
      : 0

  return { profile, answers, notes, view, domainIndex }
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
