import { describe, expect, it } from 'vitest'
import { DEMO_STATE } from '../data/demo'
import { QUESTIONS } from '../data/questions'
import type { Answer, Answers } from '../types'
import { assess, isComplete, levelForPercent, priorityFor } from './scoring'

const answerAll = (answer: Answer, overrides: Answers = {}): Answers => ({
  ...Object.fromEntries(QUESTIONS.map((question) => [question.id, answer])),
  ...overrides,
})

describe('score', () => {
  it('runs from 0% to 100%', () => {
    expect(assess(answerAll('not-started')).percent).toBe(0)
    expect(assess(answerAll('in-progress')).percent).toBe(50)
    expect(assess(answerAll('implemented')).percent).toBe(100)
  })

  it('leaves "Not Applicable" out of both sides of the calculation', () => {
    const result = assess(
      answerAll('implemented', { 'GOV-1': 'not-applicable', 'GOV-2': 'not-started' }),
    )
    expect(result.points).toBe(36)
    expect(result.maxPoints).toBe(38)
    expect(result.percent).toBe(95)
  })

  it('has no score or level when nothing applies', () => {
    const result = assess(answerAll('not-applicable'))
    expect(result.percent).toBeNull()
    expect(result.level).toBeNull()
    expect(result.domains.every((domain) => domain.percent === null)).toBe(true)
    expect(result.gaps).toEqual([])
  })
})

describe('risk level', () => {
  it.each([
    [0, 'critical'],
    [39, 'critical'],
    [40, 'high'],
    [59, 'high'],
    [60, 'moderate'],
    [79, 'moderate'],
    [80, 'strong'],
    [100, 'strong'],
  ])('rates %i%% as %s', (percent, level) => {
    expect(levelForPercent(percent)).toBe(level)
  })

  it('is held at moderate while a high-priority gap is open', () => {
    const result = assess(answerAll('implemented', { 'ACC-1': 'not-started' }))
    expect(result.percent).toBe(95)
    expect(result.level).toBe('moderate')
    expect(result.levelCapped).toBe(true)
  })

  it('stays strong when the open gap is not high priority', () => {
    const result = assess(answerAll('implemented', { 'ACC-1': 'in-progress' }))
    expect(result.level).toBe('strong')
    expect(result.levelCapped).toBe(false)
  })
})

describe('action plan', () => {
  it('derives priority from impact and progress', () => {
    expect(priorityFor('critical', 'not-started')).toBe('high')
    expect(priorityFor('critical', 'in-progress')).toBe('medium')
    expect(priorityFor('standard', 'not-started')).toBe('medium')
    expect(priorityFor('standard', 'in-progress')).toBe('low')
  })

  it('lists only open gaps, most urgent first', () => {
    const { gaps } = assess(
      answerAll('implemented', {
        'GOV-2': 'in-progress',
        'GOV-3': 'not-started',
        'INC-3': 'in-progress',
        'SUP-3': 'not-started',
        'SUP-4': 'not-applicable',
      }),
    )
    expect(gaps.map((gap) => [gap.question.id, gap.priority])).toEqual([
      ['SUP-3', 'high'],
      ['INC-3', 'medium'],
      ['GOV-3', 'medium'],
      ['GOV-2', 'low'],
    ])
  })
})

describe('demo company', () => {
  it('is a complete assessment that shows every risk level and priority', () => {
    const result = assess(DEMO_STATE.answers)
    expect(isComplete(DEMO_STATE.answers)).toBe(true)
    expect(result.percent).toBe(50)
    expect(new Set(result.domains.map((domain) => domain.level)).size).toBe(4)
    expect(new Set(result.gaps.map((gap) => gap.priority)).size).toBe(3)
  })
})
