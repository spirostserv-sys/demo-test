import { describe, expect, it } from 'vitest'
import { formatArticle, formatIso, greekLawArticle } from './references'

describe('legal references', () => {
  it.each([
    ['Art. 20(1)', 'Άρθρο 20(1)', 'Άρθρο 14(1)'],
    ['Art. 21(2)(f)', 'Άρθρο 21(2)(στ)', 'Άρθρο 15(2)(στ)'],
    // The letter i after a paragraph is a point, but after another letter it is a Roman number.
    ['Art. 21(2)(i)', 'Άρθρο 21(2)(θ)', 'Άρθρο 15(2)(θ)'],
    ['Art. 2(2)(a)(i)', 'Άρθρο 2(2)(α)(i)', 'Άρθρο 3(2)(α)(αα)'],
    ['Art. 2(2)(a)(ii)', 'Άρθρο 2(2)(α)(ii)', 'Άρθρο 3(2)(α)(αβ)'],
    ['Art. 2(2)(b) to (e)', 'Άρθρο 2(2)(β) έως (ε)', 'Άρθρο 3(2)(β) έως (ε)'],
    ['Art. 23(4)', 'Άρθρο 23(4)', 'Άρθρο 16(4)'],
  ])('writes %s as %s, and as %s of Law 5160/2024', (reference, directive, law) => {
    expect(formatArticle(reference, 'el')).toBe(directive)
    expect(formatArticle(reference, 'en')).toBe(reference)
    expect(greekLawArticle(reference)).toBe(law)
  })

  it('refuses an article without a known counterpart in Greek law', () => {
    expect(() => greekLawArticle('Art. 99(1)')).toThrow()
  })

  it('translates ISO clauses but not control numbers', () => {
    expect(formatIso('Clause 9.2', 'el')).toBe('Ενότητα 9.2')
    expect(formatIso('A.5.1', 'el')).toBe('A.5.1')
    expect(formatIso('Clause 9.2', 'en')).toBe('Clause 9.2')
  })
})
