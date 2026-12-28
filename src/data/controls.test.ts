import { describe, expect, it } from 'vitest'
import { TRANSLATIONS } from '../i18n'
import { CONTROLS, controlsIn, THEMES, themeOf } from './controls'
import { QUESTIONS } from './questions'
import { CONTENT_CHECKED, isContentStale } from './sources'

describe('Annex A of ISO/IEC 27001:2022', () => {
  it('has 93 controls in four themes', () => {
    expect(THEMES.map((theme) => controlsIn(theme).length)).toEqual([37, 8, 14, 34])
    expect(new Set(CONTROLS).size).toBe(93)
    expect(CONTROLS.map(themeOf)).toEqual(
      THEMES.flatMap((theme) => controlsIn(theme).map(() => theme)),
    )
  })

  it('contains every control that a question refers to', () => {
    const cited = QUESTIONS.flatMap(({ iso }) => iso.filter((ref) => ref.startsWith('A.')))
    for (const ref of cited) expect(CONTROLS).toContain(ref)
  })
})

describe.each(Object.values(TRANSLATIONS))('texts in "$lang"', ({ t }) => {
  it('name every control and question, and nothing else', () => {
    expect(Object.keys(t.controls)).toEqual(CONTROLS)
    expect(Object.keys(t.questions)).toEqual(QUESTIONS.map(({ id }) => id))
  })

  it('are never empty, and always give three remediation steps', () => {
    for (const [id, question] of Object.entries(t.questions)) {
      expect(question.steps, id).toHaveLength(3)
    }
    const texts = JSON.stringify([t.questions, t.controls, t.domains, t.sectors])
    expect(texts).not.toContain('""')
  })
})

describe('Greek texts', () => {
  const strings = (value: unknown): string[] =>
    typeof value === 'string'
      ? [value]
      : typeof value === 'object' && value !== null
        ? Object.values(value).flatMap(strings)
        : []

  it('contain no sentence that was left in English', () => {
    const { t } = TRANSLATIONS.el
    for (const text of strings([t.questions, t.controls, t.domains, t.report, t.soa, t.scope])) {
      if (text.length > 3) expect(text).toMatch(/[Α-Ωα-ωάέήίόύώ]/)
    }
  })
})

describe('age of the content', () => {
  const daysAfterCheck = (days: number) =>
    new Date(Date.parse(CONTENT_CHECKED) + days * 86_400_000)

  it('warns once the last check is more than a year old', () => {
    expect(isContentStale(daysAfterCheck(0))).toBe(false)
    expect(isContentStale(daysAfterCheck(360))).toBe(false)
    expect(isContentStale(daysAfterCheck(370))).toBe(true)
  })
})
