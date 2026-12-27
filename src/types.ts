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

export type DomainId = 'governance' | 'risk' | 'access' | 'incident' | 'supply'

export interface Domain {
  id: DomainId
  name: string
  /** Used where space is tight, such as chart axes. */
  shortName: string
  description: string
}

export type Answer = 'not-started' | 'in-progress' | 'implemented' | 'not-applicable'

/** How much damage a missing control can do. Drives gap priority, never the score. */
export type Impact = 'critical' | 'standard'

export interface Question {
  id: string
  domain: DomainId
  title: string
  text: string
  help: string
  /** Empty when ISO 27001 asks for something that NIS2 does not mention. */
  nis2: string[]
  iso: string[]
  impact: Impact
  remediation: string[]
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

export type View = 'profile' | 'scope' | 'assessment' | 'results'

export interface AssessmentState {
  profile: Profile | null
  answers: Answers
  notes: Notes
  view: View
  domainIndex: number
}

export type RiskLevel = 'critical' | 'high' | 'moderate' | 'strong'
export type Priority = 'high' | 'medium' | 'low'
