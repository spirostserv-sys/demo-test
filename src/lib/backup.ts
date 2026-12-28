import type { AssessmentState } from '../types'
import { parseState } from './storage'

const APP = 'nis2-iso27001-readiness-checker'

/** Raise this when a new version can no longer read older files. */
const FORMAT = 1

/** A real backup stays far below this. The limit stops a huge file from freezing the browser. */
export const MAX_BACKUP_BYTES = 1_000_000

export function createBackup(state: AssessmentState, exported = new Date()): string {
  return JSON.stringify(
    { app: APP, format: FORMAT, exported: exported.toISOString(), state },
    null,
    2,
  )
}

/** Returns null unless the text is a backup of this app that holds a company profile. */
export function parseBackup(text: string): AssessmentState | null {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return null
  }
  if (typeof raw !== 'object' || raw === null) return null
  const { app, format, state } = raw as Record<string, unknown>
  if (app !== APP || format !== FORMAT) return null
  const parsed = parseState(JSON.stringify(state) ?? null)
  return parsed.profile ? parsed : null
}
