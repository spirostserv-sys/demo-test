import type { Content } from './i18n/content.en'

export type Sector =
  | 'energy'
  | 'transport'
  | 'banking'
  | 'markets'
  | 'healthcare'
  | 'drinking-water'
  | 'waste-water'
  | 'digital'
  | 'it-services'
  | 'space'
  | 'courier'
  | 'waste'
  | 'chemicals'
  | 'food'
  | 'manufacturing'
  | 'platforms'
  | 'research'
  | 'logistics'
  | 'software'
  | 'other-finance'
  | 'other'

export type CompanySize = 'micro' | 'small' | 'medium' | 'large'

/** Turnover and balance sheet band. Optional, because headcount alone settles most cases. */
export type Financials = 'unknown' | 'small' | 'medium' | 'large'

/** Situations in which NIS2 applies regardless of company size. */
export type SpecialCase = 'qualified' | 'trust' | 'telecom' | 'cer' | 'unique'

export interface Profile {
  companyName: string
  sector: Sector
  size: CompanySize
  financials: Financials
  special: SpecialCase[]
}

export type Language = 'en' | 'el'

export type DomainId = keyof Content['domains']
export type QuestionId = keyof Content['questions']

/** An Annex A control of ISO/IEC 27001:2022, such as "A.5.1". */
export type ControlId = keyof Content['controls']

export type Answer = 'not-started' | 'in-progress' | 'implemented' | 'not-applicable'

/** How much damage a missing control can do. Drives gap priority, never the score. */
export type Impact = 'critical' | 'standard'

/** The rules behind a question. Its texts are in `src/i18n`. */
export interface Question {
  id: QuestionId
  domain: DomainId
  impact: Impact
  /** Empty when ISO 27001 asks for something that NIS2 does not mention. */
  nis2: string[]
  iso: string[]
  /** Points of the annex to Regulation (EU) 2024/2690. */
  enisa: string[]
  /** Items of the Greek authority's self-assessment tool. */
  national: string[]
}

/** Question id -> answer. A missing key means the question is unanswered. */
export type Answers = Record<string, Answer>

export interface Note {
  /** Required while the answer is "Not Applicable". */
  justification: string
  evidence: string
  owner: string
  /** ISO date (YYYY-MM-DD) or empty. */
  dueDate: string
}

/** Question id -> supporting details. A missing key means there are none. */
export type Notes = Record<string, Note>

/** A decision on one Annex A control. With `status: null` the control follows the questionnaire. */
export interface ControlEntry {
  status: Answer | null
  reason: string
}

/** Control id -> decision. A missing key means the visitor has not touched the control. */
export type ControlEntries = Record<string, ControlEntry>

/** The result on one day, kept to show progress over time. */
export interface Snapshot {
  /** ISO date (YYYY-MM-DD). */
  date: string
  percent: number
  gaps: number
  highGaps: number
}

/** The Statement of Applicability ('soa') belongs to the results step. */
export type View = 'profile' | 'scope' | 'assessment' | 'results' | 'soa'

export interface AssessmentState {
  profile: Profile | null
  answers: Answers
  notes: Notes
  controls: ControlEntries
  history: Snapshot[]
  view: View
  domainIndex: number
}

export type RiskLevel = 'critical' | 'high' | 'moderate' | 'strong'
export type Priority = 'high' | 'medium' | 'low'
