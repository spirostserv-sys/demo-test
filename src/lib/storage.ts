import { ANSWERS, COMPANY_SIZES, SECTORS } from '../data/options'
import { DOMAINS, QUESTIONS } from '../data/questions'
import type { Answers, AssessmentState, Profile, View } from '../types'
import { isComplete } from './scoring'

const STATE_KEY = 'nis2-readiness:assessment'
const THEME_KEY = 'nis2-readiness:theme'

export const EMPTY_STATE: AssessmentState = {
  profile: null,
  answers: {},
  view: 'profile',
  domainIndex: 0,
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function parseProfile(value: unknown): Profile | null {
  if (!isRecord(value)) return null
  const { companyName, sector, size } = value
  if (typeof companyName !== 'string' || !companyName.trim()) return null
  if (typeof sector !== 'string' || !Object.hasOwn(SECTORS, sector)) return null
  if (typeof size !== 'string' || !Object.hasOwn(COMPANY_SIZES, size)) return null
  return { companyName, sector, size } as Profile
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
  let view: View = 'profile'
  if (raw.view === 'assessment') view = 'assessment'
  if (raw.view === 'results') view = isComplete(answers) ? 'results' : 'assessment'

  const index = raw.domainIndex
  const domainIndex =
    typeof index === 'number' && Number.isInteger(index) && index >= 0 && index < DOMAINS.length
      ? index
      : 0

  return { profile, answers, view, domainIndex }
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
