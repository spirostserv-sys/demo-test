import { describe, expect, it } from 'vitest'
import { demoState } from '../data/demo'
import { COMPANY_SIZES, SECTORS, SPECIAL_CASES } from '../data/sectors'
import type { Profile } from '../types'
import { greekLawArticle } from './references'
import { checkScope, sizeClass } from './scope'

const check = (patch: Partial<Profile>) =>
  checkScope({
    companyName: 'Test',
    sector: 'other',
    size: 'medium',
    financials: 'unknown',
    special: [],
    ...patch,
  })

describe('size class (Recommendation 2003/361/EC)', () => {
  it('uses headcount when there are no financial figures', () => {
    expect(sizeClass('small', 'unknown')).toBe('small')
  })

  it('moves a company up only when both financial ceilings are exceeded', () => {
    expect(sizeClass('small', 'medium')).toBe('medium')
    expect(sizeClass('medium', 'large')).toBe('large')
  })

  it('never moves a company down, and leaves micro companies micro', () => {
    expect(sizeClass('large', 'small')).toBe('large')
    expect(sizeClass('micro', 'small')).toBe('micro')
  })
})

describe('NIS2 applicability (Directive (EU) 2022/2555, Articles 2 and 3)', () => {
  it.each([
    // Annex I: large is essential, medium is important, smaller is out.
    ['energy', 'large', 'essential'],
    ['energy', 'medium', 'important'],
    ['energy', 'small', 'out'],
    ['energy', 'micro', 'out'],
    // Annex II: never essential by size alone.
    ['courier', 'large', 'important'],
    ['courier', 'medium', 'important'],
    ['courier', 'small', 'out'],
    // Not listed: size does not matter.
    ['logistics', 'large', 'out'],
    ['software', 'large', 'out'],
    ['other', 'large', 'out'],
  ] as const)('rates a %s company of size "%s" as %s', (sector, size, status) => {
    expect(check({ sector, size }).status).toBe(status)
  })

  it('counts turnover and balance sheet as well as headcount', () => {
    expect(check({ sector: 'digital', size: 'small', financials: 'medium' }).status).toBe('important')
    expect(check({ sector: 'digital', size: 'medium', financials: 'large' }).status).toBe('essential')
  })

  it.each(['cer', 'qualified'] as const)('rates "%s" as essential at any size', (special) => {
    expect(check({ size: 'micro', special: [special] }).status).toBe('essential')
  })

  it('covers telecom providers at any size and makes them essential from medium size', () => {
    expect(check({ size: 'micro', special: ['telecom'] }).status).toBe('important')
    const medium = check({ size: 'medium', special: ['telecom'] })
    expect(medium.status).toBe('essential')
    expect(medium.basis).toContain('Art. 3(1)(c)')
  })

  it('treats trust services as an Annex I activity at any size', () => {
    expect(check({ size: 'micro', special: ['trust'] }).status).toBe('important')
    expect(check({ size: 'large', special: ['trust'] }).status).toBe('essential')
  })

  it('covers a small company with a unique role only if its sector is listed', () => {
    expect(check({ sector: 'energy', size: 'small', special: ['unique'] }).status).toBe('important')
    expect(check({ sector: 'other', size: 'small', special: ['unique'] }).status).toBe('out')
  })

  it('points financial entities to DORA', () => {
    expect(check({ sector: 'banking' }).notes).toContain('dora')
    expect(check({ sector: 'energy' }).notes).not.toContain('dora')
  })

  it('names an Annex point for every listed sector, and only for those', () => {
    for (const [sector, { annex, point }] of Object.entries(SECTORS)) {
      expect(point !== undefined, sector).toBe(annex !== null)
    }
  })

  it('names a legal basis that also exists in Greek law, for every combination', () => {
    for (const sector of Object.keys(SECTORS) as Profile['sector'][]) {
      for (const size of COMPANY_SIZES) {
        for (const special of [[], ...SPECIAL_CASES.map((item) => [item])]) {
          const { basis } = check({ sector, size, special })
          expect(basis.length).toBeGreaterThan(0)
          for (const article of basis) expect(greekLawArticle(article)).toMatch(/^Άρθρο [34]\(/)
        }
      }
    }
  })

  it('shows the demo company as clearly in scope', () => {
    expect(checkScope(demoState('en').profile!).status).toBe('important')
  })
})
