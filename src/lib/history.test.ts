import { describe, expect, it } from 'vitest'
import { demoState } from '../data/demo'
import type { Snapshot } from '../types'
import { MAX_SNAPSHOTS, recordSnapshot, takeSnapshot } from './history'

const snapshot = (date: string, percent: number): Snapshot => ({
  date,
  percent,
  gaps: 10,
  highGaps: 2,
})

describe('progress over time', () => {
  it('summarises an assessment', () => {
    expect(takeSnapshot(demoState('en').answers, '2027-01-10')).toEqual({
      date: '2027-01-10',
      percent: 48,
      gaps: 17,
      highGaps: 2,
    })
  })

  it('has nothing to record when no question applies', () => {
    expect(takeSnapshot({}, '2027-01-10')).toBeNull()
    expect(recordSnapshot([], null)).toEqual([])
  })

  it('adds a new day only when the result changed', () => {
    const history = [snapshot('2027-01-10', 40)]
    expect(recordSnapshot(history, snapshot('2027-02-10', 40))).toBe(history)
    expect(recordSnapshot(history, snapshot('2027-02-10', 55))).toHaveLength(2)
  })

  it('keeps one result per day', () => {
    const history = [snapshot('2027-01-10', 40), snapshot('2027-02-10', 55)]
    const updated = recordSnapshot(history, snapshot('2027-02-10', 60))
    expect(updated).toEqual([history[0], snapshot('2027-02-10', 60)])
    // Back to the old result on the same day: nothing has changed since January.
    expect(recordSnapshot(updated, snapshot('2027-02-10', 40))).toEqual([history[0]])
    expect(recordSnapshot(updated, snapshot('2027-02-10', 60))).toBe(updated)
  })

  it('does not grow without end', () => {
    let history: Snapshot[] = []
    for (let day = 0; day < MAX_SNAPSHOTS + 20; day += 1) {
      const date = new Date(Date.UTC(2027, 0, 1 + day)).toISOString().slice(0, 10)
      history = recordSnapshot(history, snapshot(date, day % 2))
    }
    expect(history).toHaveLength(MAX_SNAPSHOTS)
  })
})
