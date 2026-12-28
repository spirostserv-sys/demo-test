import type { Answer, Priority, RiskLevel } from '../types'

/** Points per answer. `null` leaves the question out of the score entirely. */
export const ANSWER_POINTS: Record<Answer, number | null> = {
  'not-started': 0,
  'in-progress': 1,
  implemented: 2,
  'not-applicable': null,
}

export const ANSWERS = Object.keys(ANSWER_POINTS) as Answer[]

/** The lowest score (%) that reaches each level. Ordered from worst to best. */
export const LEVEL_MINIMUM: Record<RiskLevel, number> = {
  critical: 0,
  high: 40,
  moderate: 60,
  strong: 80,
}

export const RISK_LEVELS = Object.keys(LEVEL_MINIMUM) as RiskLevel[]

export const PRIORITIES: Priority[] = ['high', 'medium', 'low']
