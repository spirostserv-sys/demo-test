import type { Answer, Priority, RiskLevel } from '../types'

/** Shown on the first screen, at the top of the report and PDF, and in every CSV export. */
export const DISCLAIMER =
  'Educational self-assessment tool; does not constitute legal advice, an audit, or proof of compliance with NIS2 / ISO 27001.'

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
