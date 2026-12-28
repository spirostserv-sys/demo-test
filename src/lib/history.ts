import type { Answers, Snapshot } from '../types'
import { assess } from './scoring'

/** Far more than anyone needs, but it keeps a damaged or hostile file from growing without end. */
export const MAX_SNAPSHOTS = 100

export function takeSnapshot(answers: Answers, date: string): Snapshot | null {
  const { percent, gaps } = assess(answers)
  if (percent === null) return null
  return {
    date,
    percent,
    gaps: gaps.length,
    highGaps: gaps.filter((gap) => gap.priority === 'high').length,
  }
}

const sameResult = (a: Snapshot, b: Snapshot) =>
  a.percent === b.percent && a.gaps === b.gaps && a.highGaps === b.highGaps

/**
 * Keeps one result per day, and only on days when it changed. Returns the same array when there is
 * nothing to add.
 */
export function recordSnapshot(history: Snapshot[], next: Snapshot | null): Snapshot[] {
  if (!next) return history
  const earlier = history.filter(({ date }) => date < next.date)
  const previous = earlier.at(-1)
  const today = history.find(({ date }) => date === next.date)

  if (previous && sameResult(previous, next)) return today ? earlier : history
  if (today && sameResult(today, next)) return history
  return [...earlier, next].slice(-MAX_SNAPSHOTS)
}
