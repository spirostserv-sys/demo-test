import type { Answer, CompanySize, Priority, RiskLevel, Sector } from '../types'

export const SECTORS: Record<Sector, string> = {
  tech: 'Tech / SaaS',
  finance: 'Finance',
  healthcare: 'Healthcare',
  logistics: 'Logistics',
  other: 'Other',
}

/** Headcount bands follow the EU SME definition (Recommendation 2003/361/EC). */
export const COMPANY_SIZES: Record<CompanySize, { label: string; staff: string }> = {
  micro: { label: 'Micro', staff: 'Under 10 people' },
  small: { label: 'Small', staff: '10 to 49 people' },
  medium: { label: 'Medium', staff: '50 to 249 people' },
}

/** `points: null` leaves the question out of the score entirely. */
export const ANSWERS: Record<Answer, { label: string; points: number | null }> = {
  'not-started': { label: 'Not Started', points: 0 },
  'in-progress': { label: 'In Progress', points: 1 },
  implemented: { label: 'Implemented', points: 2 },
  'not-applicable': { label: 'Not Applicable', points: null },
}

/** `min` is the lowest score (%) that reaches the level. Ordered from worst to best. */
export const RISK_LEVELS: Record<RiskLevel, { label: string; min: number; summary: string }> = {
  critical: {
    label: 'Critical',
    min: 0,
    summary: 'Basic safeguards are missing. Start with the high-priority actions below.',
  },
  high: {
    label: 'High',
    min: 40,
    summary: 'Some foundations are in place, but important gaps leave the business exposed.',
  },
  moderate: {
    label: 'Moderate',
    min: 60,
    summary: 'Most controls are under way. Close the remaining gaps, highest priority first.',
  },
  strong: {
    label: 'Strong',
    min: 80,
    summary: 'Controls are largely in place. Keep the evidence current and review it regularly.',
  },
}

export const PRIORITIES: Record<Priority, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}
