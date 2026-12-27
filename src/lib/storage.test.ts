import { describe, expect, it } from 'vitest'
import { DEMO_STATE } from '../data/demo'
import { EMPTY_STATE, parseState } from './storage'

const parse = (value: unknown) => parseState(JSON.stringify(value))

describe('saved state', () => {
  it('survives a round trip', () => {
    expect(parse(DEMO_STATE)).toEqual(DEMO_STATE)
  })

  it.each([null, '', '{broken', '[]', '"text"', '{"profile":{"companyName":"X"}}'])(
    'falls back to an empty state for %j',
    (json) => {
      expect(parseState(json)).toEqual(EMPTY_STATE)
    },
  )

  it('drops unknown questions and answers', () => {
    const state = parse({
      ...DEMO_STATE,
      view: 'assessment',
      answers: { 'GOV-1': 'implemented', 'GOV-2': 'constructor', 'OLD-9': 'implemented' },
    })
    expect(state.answers).toEqual({ 'GOV-1': 'implemented' })
  })

  it('never opens the results of an unfinished assessment', () => {
    expect(parse({ ...DEMO_STATE, answers: {} }).view).toBe('assessment')
  })

  it('ignores an out-of-range domain', () => {
    expect(parse({ ...DEMO_STATE, domainIndex: 99 }).domainIndex).toBe(0)
  })
})
