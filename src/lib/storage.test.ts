import { afterEach, describe, expect, it, vi } from 'vitest'
import { demoState } from '../data/demo'
import { EMPTY_STATE, loadLanguage, parseState } from './storage'

const DEMO_STATE = demoState('en')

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

  it('reads data from before the SoA and the history existed', () => {
    const { controls: _controls, history: _history, ...older } = DEMO_STATE
    expect(parse(older)).toEqual({ ...DEMO_STATE, controls: {}, history: [] })
  })

  it('reopens the Statement of Applicability only for a finished assessment', () => {
    expect(parse({ ...DEMO_STATE, view: 'soa' }).view).toBe('soa')
    expect(parse({ ...DEMO_STATE, view: 'soa', answers: {} }).view).toBe('assessment')
  })

  it('sorts the history and keeps one entry per day', () => {
    const entry = (date: string, percent: number) => ({ date, percent, gaps: 3, highGaps: 1 })
    const { history } = parse({
      ...DEMO_STATE,
      history: [
        entry('2027-03-01', 60),
        entry('2027-01-01', 40),
        entry('2027-03-01', 65),
        { ...entry('2027-04-01', 70), highGaps: 9 },
        'damaged',
      ],
    })
    expect(history).toEqual([entry('2027-01-01', 40), entry('2027-03-01', 65)])
  })

  it('ignores an out-of-range domain', () => {
    expect(parse({ ...DEMO_STATE, domainIndex: 99 }).domainIndex).toBe(0)
  })
})

describe('language', () => {
  afterEach(() => vi.unstubAllGlobals())
  const saved = (value: string | null) =>
    vi.stubGlobal('localStorage', { getItem: () => value })

  it('follows the link first, then the last choice, then the browser', () => {
    saved('en')
    expect(loadLanguage('?lang=el', ['en-US'])).toBe('el')
    expect(loadLanguage('', ['el-GR'])).toBe('en')
    saved(null)
    expect(loadLanguage('', ['fr-FR', 'el-GR', 'en'])).toBe('el')
  })

  it('falls back to English for anything it does not know', () => {
    saved('constructor')
    expect(loadLanguage('?lang=../el', ['de-DE'])).toBe('en')
  })

  it('works when the browser blocks localStorage', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('blocked')
      },
    })
    expect(loadLanguage('', ['el'])).toBe('el')
  })
})
