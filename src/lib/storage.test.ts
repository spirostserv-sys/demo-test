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

  it('drops damaged notes and profile details', () => {
    const state = parse({
      profile: { ...DEMO_STATE.profile, financials: 'huge', special: ['cer', 'made-up'] },
      answers: {},
      notes: {
        'GOV-1': { owner: 'CEO', evidence: 42, dueDate: 'soon', extra: true },
        'OLD-9': { owner: 'X' },
      },
    })
    expect(state.profile).toMatchObject({ financials: 'unknown', special: ['cer'] })
    expect(state.notes).toEqual({
      'GOV-1': { justification: '', evidence: '', owner: 'CEO', dueDate: '' },
    })
  })

  it('keeps the answers of the first version and asks for the sector again', () => {
    const state = parse({
      profile: { companyName: 'Old Co', sector: 'tech', size: 'small' },
      answers: { 'GOV-1': 'implemented' },
      view: 'results',
      domainIndex: 0,
    })
    expect(state.view).toBe('profile')
    expect(state.profile).toMatchObject({ companyName: 'Old Co', sector: 'other', special: [] })
    expect(state.answers).toEqual({ 'GOV-1': 'implemented' })
  })

  it('does not open the results while a "Not Applicable" answer lacks its reason', () => {
    const answers = { ...DEMO_STATE.answers, 'ACC-5': 'not-applicable' }
    expect(parse({ ...DEMO_STATE, answers }).view).toBe('assessment')
  })

  it('never opens the results of an unfinished assessment', () => {
    expect(parse({ ...DEMO_STATE, answers: {} }).view).toBe('assessment')
  })

  it('ignores an out-of-range domain', () => {
    expect(parse({ ...DEMO_STATE, domainIndex: 99 }).domainIndex).toBe(0)
  })
})
