export type Sector = 'tech' | 'finance' | 'healthcare' | 'logistics' | 'other'
export type CompanySize = 'micro' | 'small' | 'medium'

export interface Profile {
  companyName: string
  sector: Sector
  size: CompanySize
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
  nis2: string[]
  iso: string[]
  impact: Impact
  remediation: string[]
}

/** Question id -> answer. A missing key means the question is unanswered. */
export type Answers = Record<string, Answer>

export type View = 'profile' | 'assessment' | 'results'

export interface AssessmentState {
  profile: Profile | null
  answers: Answers
  view: View
  domainIndex: number
}

export type RiskLevel = 'critical' | 'high' | 'moderate' | 'strong'
export type Priority = 'high' | 'medium' | 'low'
