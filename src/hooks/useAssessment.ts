import { useCallback, useEffect, useState } from 'react'
import { demoState } from '../data/demo'
import { recordSnapshot, takeSnapshot } from '../lib/history'
import { EMPTY_NOTE, EMPTY_STATE, loadState, saveState } from '../lib/storage'
import { isoToday } from '../lib/format'
import type { Answer, AssessmentState, ControlEntry, Language, Note } from '../types'

const EMPTY_ENTRY: ControlEntry = { status: null, reason: '' }

/**
 * Holds the visitor's own assessment (saved to localStorage) and, while it is open, a separate
 * in-memory demo. Loading the demo therefore never overwrites someone's real answers.
 */
export function useAssessment() {
  const [own, setOwn] = useState<AssessmentState>(loadState)
  const [demo, setDemo] = useState<AssessmentState | null>(null)

  useEffect(() => saveState(own), [own])

  const isDemo = demo !== null

  const change = useCallback(
    (next: (state: AssessmentState) => AssessmentState) => {
      if (isDemo) setDemo((current) => current && next(current))
      else setOwn(next)
    },
    [isDemo],
  )

  /** Called when the report opens, so that progress over time needs no extra click. */
  const recordResult = useCallback(
    () =>
      change((state) => {
        const history = recordSnapshot(state.history, takeSnapshot(state.answers, isoToday()))
        return history === state.history ? state : { ...state, history }
      }),
    [change],
  )

  return {
    state: demo ?? own,
    isDemo,
    hasSavedData: own.profile !== null,
    recordResult,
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
    setControl: (controlId: string, patch: Partial<ControlEntry>) =>
      change((state) => ({
        ...state,
        controls: {
          ...state.controls,
          [controlId]: { ...EMPTY_ENTRY, ...state.controls[controlId], ...patch },
        },
      })),
    /** Also used to switch the language of an open demo, which keeps the current screen. */
    openDemo: (lang: Language) =>
      setDemo((current) => ({
        ...demoState(lang),
        ...(current && { view: current.view, domainIndex: current.domainIndex }),
      })),
    exitDemo: () => setDemo(null),
    restore: setOwn,
    clear: () => setOwn(EMPTY_STATE),
  }
}
