import type { CompanySize, Financials, Sector, SpecialCase } from '../types'

export interface SectorInfo {
  /** Annex and point of Directive (EU) 2022/2555, or null when the activity is not listed. */
  annex: 'I' | 'II' | null
  point?: number
  /** Financial entities follow DORA instead of the NIS2 rules on risk management and reporting. */
  dora?: boolean
}

/** Public administration (Annex I, point 10) is left out: this tool is for companies. */
export const SECTORS: Record<Sector, SectorInfo> = {
  energy: { annex: 'I', point: 1 },
  transport: { annex: 'I', point: 2 },
  banking: { annex: 'I', point: 3, dora: true },
  markets: { annex: 'I', point: 4, dora: true },
  healthcare: { annex: 'I', point: 5 },
  'drinking-water': { annex: 'I', point: 6 },
  'waste-water': { annex: 'I', point: 7 },
  digital: { annex: 'I', point: 8 },
  'it-services': { annex: 'I', point: 9 },
  space: { annex: 'I', point: 11 },
  courier: { annex: 'II', point: 1 },
  waste: { annex: 'II', point: 2 },
  chemicals: { annex: 'II', point: 3 },
  food: { annex: 'II', point: 4 },
  manufacturing: { annex: 'II', point: 5 },
  platforms: { annex: 'II', point: 6 },
  research: { annex: 'II', point: 7 },
  logistics: { annex: null },
  software: { annex: null },
  'other-finance': { annex: null },
  other: { annex: null },
}

/** Order in which the sector list groups the annexes. */
export const ANNEXES: SectorInfo['annex'][] = ['I', 'II', null]

/** Headcount bands of the EU SME definition (Recommendation 2003/361/EC, Annex, Art. 2). */
export const COMPANY_SIZES: CompanySize[] = ['micro', 'small', 'medium', 'large']

/**
 * Financial ceilings of the same definition. A company stays in the lower class while either figure
 * is within the ceiling, so it moves up only when both are exceeded.
 */
export const FINANCIALS: Financials[] = ['unknown', 'small', 'medium', 'large']

export const SPECIAL_CASES: SpecialCase[] = ['qualified', 'trust', 'telecom', 'cer', 'unique']
