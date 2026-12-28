import { describe, expect, it } from 'vitest'
import { demoState } from '../data/demo'
import type { Answers, ControlEntries } from '../types'
import { buildSoa, combineAnswers, decideControl } from './soa'
import { EMPTY_NOTE } from './storage'

const reason = 'Fully remote company without offices'
const decide = (
  id: Parameters<typeof decideControl>[0],
  answers: Answers = {},
  entries: ControlEntries = {},
) => decideControl(id, answers, { 'ACC-5': { ...EMPTY_NOTE, justification: reason } }, entries)

describe('Statement of Applicability', () => {
  it('has a decision for each of the 93 controls, answered or not', () => {
    expect(buildSoa({}, {}, {})).toHaveLength(93)
    expect(buildSoa({}, {}, {}).every((control) => !control.decided)).toBe(true)
  })

  it('takes the status from the questionnaire', () => {
    expect(decide('A.8.5', { 'ACC-1': 'in-progress' })).toMatchObject({
      status: 'in-progress',
      decided: true,
    })
  })

  it('uses the weakest answer when several questions touch a control', () => {
    expect(combineAnswers([])).toBeNull()
    expect(combineAnswers(['implemented', 'not-started', 'in-progress'])).toBe('not-started')
    // One question that does not apply is no reason to exclude the whole control.
    expect(combineAnswers(['not-applicable', 'implemented'])).toBe('implemented')
    expect(combineAnswers(['not-applicable', 'not-applicable'])).toBe('not-applicable')
  })

  it('takes over the reason of an excluded question', () => {
    expect(decide('A.7.1', { 'ACC-5': 'not-applicable' })).toMatchObject({
      status: 'not-applicable',
      reason,
      decided: true,
    })
  })

  it('lets the visitor decide differently, but not exclude a control without a reason', () => {
    const answers: Answers = { 'ACC-1': 'implemented' }
    const exclude = (text: string) =>
      decide('A.8.5', answers, { 'A.8.5': { status: 'not-applicable', reason: text } })
    expect(exclude('').decided).toBe(false)
    expect(exclude('n/a').decided).toBe(false)
    expect(exclude('There is no system with a login').decided).toBe(true)
  })

  it('links controls to NIS2 through the ENISA table', () => {
    expect(decide('A.8.24').nis2).toContain('Art. 21(2)(h)')
    expect(decide('A.5.6').nis2).toEqual([])
  })

  it('shows a demo company that is part of the way there', () => {
    const { answers, notes, controls } = demoState('en')
    const decided = buildSoa(answers, notes, controls).filter((control) => control.decided).length
    expect(decided).toBeGreaterThan(30)
    expect(decided).toBeLessThan(93)
  })
})
