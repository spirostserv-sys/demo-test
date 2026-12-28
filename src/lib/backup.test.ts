import { describe, expect, it } from 'vitest'
import { demoState } from '../data/demo'
import { createBackup, MAX_BACKUP_BYTES, parseBackup } from './backup'

const demo = demoState('el')

/** A backup file whose assessment was changed by hand. */
const edited = (state: unknown) =>
  JSON.stringify({ ...JSON.parse(createBackup(demo)), state })

describe('backup', () => {
  it('restores everything, including Greek text', () => {
    expect(parseBackup(createBackup(demo))).toEqual(demo)
  })

  it('stays far below the size limit even when every field is full', () => {
    const reason = 'ώ'.repeat(500)
    const controls = Object.fromEntries(
      Array.from({ length: 93 }, (_, index) => [`A.${index}`, { status: null, reason }]),
    )
    expect(new Blob([createBackup({ ...demo, controls })]).size).toBeLessThan(MAX_BACKUP_BYTES / 2)
  })

  it.each([
    '',
    '{broken',
    'null',
    '[]',
    '{}',
    JSON.stringify(demo),
    JSON.stringify({ app: 'another-app', format: 1, state: demo }),
    JSON.stringify({ app: 'nis2-iso27001-readiness-checker', format: 2, state: demo }),
    edited(undefined),
    edited({ ...demo, profile: null }),
  ])('refuses a file that is not a backup (%#)', (text) => {
    expect(parseBackup(text)).toBeNull()
  })

  it('copies only known values from an edited file', () => {
    const state = parseBackup(
      edited({
        ...demo,
        view: 'admin',
        answers: { 'GOV-1': '<img src=x onerror=alert(1)>', 'GOV-2': 'implemented' },
        controls: { 'A.5.1': { status: 'done', reason: 5 }, 'A.9.9': { status: 'implemented' } },
        history: [{ date: '2027-99-99', percent: 50 }, { date: '2027-01-01', percent: 500 }],
        __proto__: { polluted: true },
        extra: 'value',
      }),
    )!
    expect(state.answers).toEqual({ 'GOV-2': 'implemented' })
    expect(state.controls).toEqual({})
    expect(state.history).toEqual([])
    expect(state.view).toBe('profile')
    expect(state).not.toHaveProperty('extra')
    expect(({} as Record<string, unknown>).polluted).toBeUndefined()
  })

  it('shortens texts that are longer than the app allows', () => {
    const state = parseBackup(
      edited({
        ...demo,
        profile: { ...demo.profile, companyName: 'x'.repeat(5000) },
        notes: { 'GOV-1': { evidence: 'x'.repeat(5000), owner: 'x'.repeat(5000) } },
      }),
    )!
    expect(state.profile!.companyName).toHaveLength(80)
    expect(state.notes['GOV-1'].evidence).toHaveLength(500)
    expect(state.notes['GOV-1'].owner).toHaveLength(80)
  })
})
