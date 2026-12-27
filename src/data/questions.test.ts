import { describe, expect, it } from 'vitest'
import { questionsIn } from '../lib/scoring'
import { DOMAINS, QUESTIONS } from './questions'

describe('question bank', () => {
  it('has 20 questions with unique ids, four in each of five domains', () => {
    expect(QUESTIONS).toHaveLength(20)
    expect(new Set(QUESTIONS.map((question) => question.id)).size).toBe(20)
    expect(DOMAINS.map((domain) => questionsIn(domain).length)).toEqual([4, 4, 4, 4, 4])
  })

  it('covers all ten measures of NIS2 Art. 21(2)', () => {
    const cited = QUESTIONS.flatMap((question) => question.nis2)
    for (const point of 'abcdefghij') expect(cited).toContain(`Art. 21(2)(${point})`)
  })

  it('gives every question a NIS2 and an ISO reference and remediation steps', () => {
    for (const question of QUESTIONS) {
      expect(question.nis2.length, question.id).toBeGreaterThan(0)
      expect(question.iso.length, question.id).toBeGreaterThan(0)
      expect(question.remediation.length, question.id).toBeGreaterThan(0)
    }
  })
})
