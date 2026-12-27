import { COMPANY_SIZES, SECTORS } from '../data/sectors'
import type { CompanySize, Financials, Profile } from '../types'

export type ScopeStatus = 'essential' | 'important' | 'out'

export interface ScopeResult {
  status: ScopeStatus
  /** Size class after applying the financial ceilings. */
  size: CompanySize
  reason: string
  /** Articles of Directive (EU) 2022/2555 behind the result. */
  basis: string[]
  notes: string[]
}

export const SCOPE_LABELS: Record<ScopeStatus, string> = {
  essential: 'Likely Essential Entity',
  important: 'Likely Important Entity',
  out: 'Likely Out of Scope',
}

const SIZE_ORDER: CompanySize[] = ['micro', 'small', 'medium', 'large']

/** Headcount and money are separate routes into a higher class, so the higher one counts. */
export function sizeClass(headcount: CompanySize, financials: Financials): CompanySize {
  // Within the lowest ceiling, money lifts nobody: a micro company stays micro.
  if (financials === 'unknown' || financials === 'small') return headcount
  return SIZE_ORDER.indexOf(financials) > SIZE_ORDER.indexOf(headcount) ? financials : headcount
}

export function annexReference({ sector }: Pick<Profile, 'sector'>): string {
  const { annex, point } = SECTORS[sector]
  return annex ? `Annex ${annex}, point ${point}` : 'Not listed in Annex I or II'
}

type Verdict = Pick<ScopeResult, 'status' | 'reason' | 'basis'>

function decide(profile: Profile, size: CompanySize): Verdict {
  const { annex } = SECTORS[profile.sector]
  const has = (item: Profile['special'][number]) => profile.special.includes(item)
  const mediumOrLarger = size === 'medium' || size === 'large'
  const sizeLabel = COMPANY_SIZES[size].label.toLowerCase()

  if (has('cer')) {
    return {
      status: 'essential',
      reason: 'Critical entities under Directive (EU) 2022/2557 are essential whatever their size.',
      basis: ['Art. 2(3)', 'Art. 3(1)(f)'],
    }
  }
  if (has('qualified')) {
    return {
      status: 'essential',
      reason:
        'Qualified trust service providers, top-level domain registries and DNS service providers are essential whatever their size.',
      basis: ['Art. 2(2)(a)', 'Art. 3(1)(b)'],
    }
  }
  if (has('telecom')) {
    return mediumOrLarger
      ? {
          status: 'essential',
          reason: 'Public telecom providers are essential from medium size upwards.',
          basis: ['Art. 2(2)(a)(i)', size === 'large' ? 'Art. 3(1)(a)' : 'Art. 3(1)(c)'],
        }
      : {
          status: 'important',
          reason: 'Public telecom providers are covered whatever their size.',
          basis: ['Art. 2(2)(a)(i)', 'Art. 3(2)'],
        }
  }

  // Trust services are themselves an Annex I activity, whichever sector was chosen.
  const listed = has('trust') ? 'I' : annex

  if (!listed) {
    return {
      status: 'out',
      reason: 'This activity is not listed in Annex I or II, so NIS2 does not cover it directly.',
      basis: ['Art. 2(1)'],
    }
  }
  if (listed === 'I' && size === 'large') {
    return {
      status: 'essential',
      reason: 'Large companies in an Annex I sector are essential entities.',
      basis: ['Art. 2(1)', 'Art. 3(1)(a)'],
    }
  }
  if (mediumOrLarger) {
    return {
      status: 'important',
      reason: `A ${sizeLabel} company in an Annex ${listed} sector is normally an important entity.`,
      basis: ['Art. 2(1)', 'Art. 3(2)'],
    }
  }
  if (has('trust')) {
    return {
      status: 'important',
      reason: 'Trust service providers are covered whatever their size.',
      basis: ['Art. 2(2)(a)(ii)', 'Art. 3(2)'],
    }
  }
  if (has('unique')) {
    return {
      status: 'important',
      reason: 'A listed company with a unique or critical role can be covered whatever its size.',
      basis: ['Art. 2(2)(b) to (e)', 'Art. 3(2)'],
    }
  }
  return {
    status: 'out',
    reason: `The sector is listed, but a ${sizeLabel} company is normally below the size threshold.`,
    basis: ['Art. 2(1)'],
  }
}

/**
 * Indicates whether NIS2 is likely to apply, from Articles 2 and 3 of the Directive. National law
 * and the national authority decide in the end.
 */
export function checkScope(profile: Profile): ScopeResult {
  const size = sizeClass(profile.size, profile.financials)
  const verdict = decide(profile, size)
  const { annex, dora } = SECTORS[profile.sector]
  const notes: string[] = []

  if (profile.financials === 'unknown' && annex && verdict.status !== 'essential') {
    if (size === 'micro' || size === 'small') {
      notes.push(
        'With under 50 people you still count as medium if turnover and balance sheet total are both above €10 million.',
      )
    } else if (annex === 'I' && size === 'medium') {
      notes.push(
        'With under 250 people you still count as large, and therefore essential, if turnover is above €50 million and the balance sheet total above €43 million.',
      )
    }
  }
  if (profile.special.includes('unique') && annex && verdict.status === 'important') {
    notes.push(
      'The national authority identifies these companies and may classify them as essential (Art. 3(1)(e)).',
    )
  }
  if (dora) {
    notes.push(
      'For financial entities, the DORA rules on ICT risk and incident reporting apply instead of those in NIS2 (Art. 4).',
    )
  }
  if (verdict.status === 'out') {
    notes.push(
      'You can still use this assessment and ISO 27001 voluntarily. Customers that are in scope have to manage supplier risk and may ask you for the same controls.',
    )
  }

  return { ...verdict, size, notes }
}
