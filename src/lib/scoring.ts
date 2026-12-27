import { ANSWERS, RISK_LEVELS } from '../data/options'
import { DOMAINS, QUESTIONS } from '../data/questions'
import type { Answer, Answers, Domain, Impact, Notes, Priority, Question, RiskLevel } from '../types'

export interface Score {
  points: number
  maxPoints: number
  /** Whole percent, or null when nothing applicable has been answered. */
  percent: number | null
  counts: Record<Answer, number>
}

export interface DomainResult extends Score {
  domain: Domain
  level: RiskLevel | null
}

export interface Gap {
  question: Question
  domain: Domain
  answer: 'not-started' | 'in-progress'
  priority: Priority
}

export interface Assessment extends Score {
  level: RiskLevel | null
  /** True when an open high-priority gap holds the level below Strong. */
  levelCapped: boolean
  domains: DomainResult[]
  gaps: Gap[]
}

const MAX_POINTS = ANSWERS.implemented.points ?? 0

export function scoreQuestions(questions: Question[], answers: Answers): Score {
  const counts: Score['counts'] = {
    'not-started': 0,
    'in-progress': 0,
    implemented: 0,
    'not-applicable': 0,
  }
  let points = 0
  let maxPoints = 0

  for (const question of questions) {
    const answer = answers[question.id]
    if (!answer) continue
    counts[answer] += 1
    const earned = ANSWERS[answer].points
    if (earned === null) continue
    points += earned
    maxPoints += MAX_POINTS
  }

  return {
    points,
    maxPoints,
    percent: maxPoints === 0 ? null : Math.round((points / maxPoints) * 100),
    counts,
  }
}

export function levelForPercent(percent: number | null): RiskLevel | null {
  if (percent === null) return null
  if (percent >= RISK_LEVELS.strong.min) return 'strong'
  if (percent >= RISK_LEVELS.moderate.min) return 'moderate'
  if (percent >= RISK_LEVELS.high.min) return 'high'
  return 'critical'
}

export function priorityFor(impact: Impact, answer: Gap['answer']): Priority {
  if (impact === 'critical') return answer === 'not-started' ? 'high' : 'medium'
  return answer === 'not-started' ? 'medium' : 'low'
}

const PRIORITY_ORDER: Record<Priority, number> = { high: 0, medium: 1, low: 2 }
const IMPACT_ORDER: Record<Impact, number> = { critical: 0, standard: 1 }

/** Every "Not Started" or "In Progress" answer, most urgent first. */
export function findGaps(answers: Answers): Gap[] {
  const gaps: Gap[] = []
  for (const domain of DOMAINS) {
    for (const question of questionsIn(domain)) {
      const answer = answers[question.id]
      if (answer !== 'not-started' && answer !== 'in-progress') continue
      gaps.push({ question, domain, answer, priority: priorityFor(question.impact, answer) })
    }
  }
  // Array.sort is stable, so ties keep the order of the questionnaire.
  return gaps.sort(
    (a, b) =>
      PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] ||
      IMPACT_ORDER[a.question.impact] - IMPACT_ORDER[b.question.impact],
  )
}

export function assess(answers: Answers): Assessment {
  const total = scoreQuestions(QUESTIONS, answers)
  const gaps = findGaps(answers)
  const levelByScore = levelForPercent(total.percent)

  // An average can hide one dangerous hole, so Strong also requires no high-priority gap.
  const levelCapped = levelByScore === 'strong' && gaps.some((gap) => gap.priority === 'high')

  return {
    ...total,
    level: levelCapped ? 'moderate' : levelByScore,
    levelCapped,
    gaps,
    domains: DOMAINS.map((domain) => {
      const score = scoreQuestions(questionsIn(domain), answers)
      return { ...score, domain, level: levelForPercent(score.percent) }
    }),
  }
}

export function questionsIn(domain: Domain): Question[] {
  return QUESTIONS.filter((question) => question.domain === domain.id)
}

/** Long enough to rule out "n/a" and "-", short enough for a real one-line reason. */
export const MIN_JUSTIFICATION = 10

export function hasJustification(questionId: string, notes: Notes): boolean {
  return (notes[questionId]?.justification.trim().length ?? 0) >= MIN_JUSTIFICATION
}

/**
 * "Not Applicable" removes a question from the score, so it only counts as an answer once there is
 * a reason. Otherwise anyone could raise the score by excluding whatever is missing.
 */
export function isAnswered(questionId: string, answers: Answers, notes: Notes): boolean {
  const answer = answers[questionId]
  if (!answer) return false
  return answer !== 'not-applicable' || hasJustification(questionId, notes)
}

export function countAnswered(questions: Question[], answers: Answers, notes: Notes): number {
  return questions.filter(({ id }) => isAnswered(id, answers, notes)).length
}

/** The results stay locked until this is true. */
export function isComplete(answers: Answers, notes: Notes): boolean {
  return countAnswered(QUESTIONS, answers, notes) === QUESTIONS.length
}
