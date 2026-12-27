import { describe, expect, it } from 'vitest'
import { questionsIn } from '../lib/scoring'
import { DOMAINS, QUESTIONS } from './questions'

describe('question bank', () => {
  it('has 24 questions with unique ids in five domains', () => {
    expect(QUESTIONS).toHaveLength(24)
    expect(new Set(QUESTIONS.map((question) => question.id)).size).toBe(24)
    expect(DOMAINS.map((domain) => questionsIn(domain).length)).toEqual([5, 5, 5, 4, 5])
  })

  it('covers all ten measures of NIS2 Art. 21(2)', () => {
    const cited = QUESTIONS.flatMap((question) => question.nis2)
    for (const point of 'abcdefghij') expect(cited).toContain(`Art. 21(2)(${point})`)
  })

  it('covers the core ISO 27001 requirements that NIS2 does not spell out', () => {
    const cited = QUESTIONS.flatMap((question) => question.iso)
    for (const ref of ['Clause 4.3', 'Clause 6.1.3 d)', 'Clause 9.3', 'A.7.1']) {
      expect(cited).toContain(ref)
    }
  })

  it('cites no NIS2 article only where the requirement comes from ISO 27001 alone', () => {
    const isoOnly = QUESTIONS.filter((question) => question.nis2.length === 0)
    expect(isoOnly.map((question) => question.id)).toEqual(['GOV-5', 'RSK-5'])
  })

  it('gives every question an ISO reference and remediation steps', () => {
    for (const question of QUESTIONS) {
      expect(question.iso.length, question.id).toBeGreaterThan(0)
      expect(question.remediation.length, question.id).toBeGreaterThan(0)
    }
  })
})
