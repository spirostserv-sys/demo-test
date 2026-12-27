import { useEffect, useState } from 'react'
import { DEMO_STATE } from '../data/demo'
import { EMPTY_NOTE, EMPTY_STATE, loadState, saveState } from '../lib/storage'
import type { Answer, AssessmentState, Note } from '../types'

/**
 * Holds the visitor's own assessment (saved to localStorage) and, while it is open, a separate
 * in-memory demo. Loading the demo therefore never overwrites someone's real answers.
 */
export function useAssessment() {
  const [own, setOwn] = useState<AssessmentState>(loadState)
  const [demo, setDemo] = useState<AssessmentState | null>(null)

  useEffect(() => saveState(own), [own])

  const isDemo = demo !== null

  function change(next: (state: AssessmentState) => AssessmentState) {
    if (isDemo) setDemo((current) => current && next(current))
    else setOwn(next)
  }

  return {
    state: demo ?? own,
    isDemo,
    hasSavedData: own.profile !== null,
    update: (patch: Partial<AssessmentState>) => change((state) => ({ ...state, ...patch })),
    setAnswer: (questionId: string, answer: Answer) =>
      change((state) => ({ ...state, answers: { ...state.answers, [questionId]: answer } })),
    setNote: (questionId: string, patch: Partial<Note>) =>
      change((state) => ({
        ...state,
        notes: {
          ...state.notes,
          [questionId]: { ...EMPTY_NOTE, ...state.notes[questionId], ...patch },
        },
      })),
    openDemo: () => setDemo(DEMO_STATE),
    exitDemo: () => setDemo(null),
    clear: () => setOwn(EMPTY_STATE),
  }
}
