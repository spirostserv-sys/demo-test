import { CONTROLS } from '../data/controls'
import { articlesForControl } from '../data/enisa'
import { QUESTIONS } from '../data/questions'
import type { Answer, Answers, ControlEntries, ControlId, Notes, Question } from '../types'
import { isReason } from './scoring'

export interface ControlDecision {
  id: ControlId
  /** Questions of the assessment that refer to this control. */
  questions: Question[]
  /** NIS2 articles connected with this control in ENISA's table. */
  nis2: string[]
  /** What the questionnaire says, or null when it does not cover the control. */
  derived: Answer | null
  /** The visitor's own choice, otherwise the derived status. */
  status: Answer | null
  reason: string
  /** False while there is no status, or an exclusion lacks its reason. */
  decided: boolean
}

const WORST_FIRST: Answer[] = ['not-started', 'in-progress', 'implemented']

/**
 * The answer for a control that one or more questions touch. The weakest one counts, and the control
 * is excluded only when none of them applies.
 */
export function combineAnswers(given: Answer[]): Answer | null {
  if (given.length === 0) return null
  return WORST_FIRST.find((answer) => given.includes(answer)) ?? 'not-applicable'
}

export function decideControl(
  id: ControlId,
  answers: Answers,
  notes: Notes,
  entries: ControlEntries,
): ControlDecision {
  const questions = QUESTIONS.filter(({ iso }) => iso.includes(id))
  const derived = combineAnswers(questions.map(({ id }) => answers[id]).filter(Boolean))
  const entry = entries[id]
  const status = entry?.status ?? derived

  let reason = entry?.reason ?? ''
  if (!reason && status === 'not-applicable' && derived === 'not-applicable') {
    reason = questions
      .map((question) => notes[question.id]?.justification.trim())
      .filter(Boolean)
      .join(' ')
  }

  return {
    id,
    questions,
    nis2: articlesForControl(id),
    derived,
    status,
    reason,
    decided: status !== null && (status !== 'not-applicable' || isReason(reason)),
  }
}

/** All 93 Annex A controls, as ISO/IEC 27001:2022 Clause 6.1.3 d) asks for. */
export function buildSoa(
  answers: Answers,
  notes: Notes,
  entries: ControlEntries,
): ControlDecision[] {
  return CONTROLS.map((id) => decideControl(id, answers, notes, entries))
}
