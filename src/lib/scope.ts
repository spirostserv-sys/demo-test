import { SECTORS } from '../data/sectors'
import type { CompanySize, Financials, Profile } from '../types'

export type ScopeStatus = 'essential' | 'important' | 'out'

/** Why a company gets its result. The explanations are in `src/i18n`. */
export type ScopeReason =
  | 'cer'
  | 'qualified'
  | 'telecomMedium'
  | 'telecomSmall'
  | 'notListed'
  | 'largeAnnexI'
  | 'listed'
  | 'trust'
  | 'unique'
  | 'belowThreshold'

export type ScopeNote = 'checkMedium' | 'checkLarge' | 'authorityDecides' | 'dora' | 'voluntary'

export interface ScopeResult {
  status: ScopeStatus
  reason: ScopeReason
  /** Articles of Directive (EU) 2022/2555 behind the result. */
  basis: string[]
  /** Size class after applying the financial ceilings. */
  size: CompanySize
  /** The annex that decided the result, or null when the activity is not listed. */
  annex: 'I' | 'II' | null
  notes: ScopeNote[]
}

const SIZE_ORDER: CompanySize[] = ['micro', 'small', 'medium', 'large']

/** Headcount and money are separate routes into a higher class, so the higher one counts. */
export function sizeClass(headcount: CompanySize, financials: Financials): CompanySize {
  // Within the lowest ceiling, money lifts nobody: a micro company stays micro.
  if (financials === 'unknown' || financials === 'small') return headcount
  return SIZE_ORDER.indexOf(financials) > SIZE_ORDER.indexOf(headcount) ? financials : headcount
}

type Verdict = Pick<ScopeResult, 'status' | 'reason' | 'basis'>

function decide(profile: Profile, size: CompanySize, annex: ScopeResult['annex']): Verdict {
  const has = (item: Profile['special'][number]) => profile.special.includes(item)
  const mediumOrLarger = size === 'medium' || size === 'large'

  if (has('cer')) {
    return { status: 'essential', reason: 'cer', basis: ['Art. 2(3)', 'Art. 3(1)(f)'] }
  }
  if (has('qualified')) {
    return { status: 'essential', reason: 'qualified', basis: ['Art. 2(2)(a)', 'Art. 3(1)(b)'] }
  }
  if (has('telecom')) {
    return mediumOrLarger
      ? {
          status: 'essential',
          reason: 'telecomMedium',
          basis: ['Art. 2(2)(a)(i)', size === 'large' ? 'Art. 3(1)(a)' : 'Art. 3(1)(c)'],
        }
      : { status: 'important', reason: 'telecomSmall', basis: ['Art. 2(2)(a)(i)', 'Art. 3(2)'] }
  }
  if (!annex) {
    return { status: 'out', reason: 'notListed', basis: ['Art. 2(1)'] }
  }
  if (annex === 'I' && size === 'large') {
    return { status: 'essential', reason: 'largeAnnexI', basis: ['Art. 2(1)', 'Art. 3(1)(a)'] }
  }
  if (mediumOrLarger) {
    return { status: 'important', reason: 'listed', basis: ['Art. 2(1)', 'Art. 3(2)'] }
  }
  if (has('trust')) {
    return { status: 'important', reason: 'trust', basis: ['Art. 2(2)(a)(ii)', 'Art. 3(2)'] }
  }
  if (has('unique')) {
    return { status: 'important', reason: 'unique', basis: ['Art. 2(2)(b) to (e)', 'Art. 3(2)'] }
  }
  return { status: 'out', reason: 'belowThreshold', basis: ['Art. 2(1)'] }
}

/**
 * Indicates whether NIS2 is likely to apply, from Articles 2 and 3 of the Directive. National law
 * and the national authority decide in the end.
 */
export function checkScope(profile: Profile): ScopeResult {
  const sector = SECTORS[profile.sector]
  const size = sizeClass(profile.size, profile.financials)
  // Trust services are themselves an Annex I activity, whichever sector was chosen.
  const annex = profile.special.includes('trust') ? 'I' : sector.annex
  const verdict = decide(profile, size, annex)
  const notes: ScopeNote[] = []

  if (profile.financials === 'unknown' && sector.annex && verdict.status !== 'essential') {
    if (size === 'micro' || size === 'small') notes.push('checkMedium')
    else if (sector.annex === 'I' && size === 'medium') notes.push('checkLarge')
  }
  if (profile.special.includes('unique') && sector.annex && verdict.status === 'important') {
    notes.push('authorityDecides')
  }
  if (sector.dora) notes.push('dora')
  if (verdict.status === 'out') notes.push('voluntary')

  return { ...verdict, size, annex, notes }
}
