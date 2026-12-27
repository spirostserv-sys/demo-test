import { ChevronRight, CircleAlert } from 'lucide-react'
import { useState } from 'react'
import { hasJustification, MIN_JUSTIFICATION } from '../lib/scoring'
import { EMPTY_NOTE, MAX_NOTE_LENGTH } from '../lib/storage'
import type { Answer, Note, Question } from '../types'
import { FIELD } from './fields'

interface NoteFieldsProps {
  question: Question
  answer: Answer | undefined
  note: Note | undefined
  onChange: (patch: Partial<Note>) => void
}

export function NoteFields({ question, answer, note = EMPTY_NOTE, onChange }: NoteFieldsProps) {
  // Only the first render decides. Clearing a field must not close the section while someone types.
  const [startsOpen] = useState(Boolean(note.evidence || note.owner || note.dueDate))
  const missing = !hasJustification(question.id, { [question.id]: note })
  const isClause = question.iso.some((ref) => ref.startsWith('Clause'))
  const id = (field: string) => `${question.id}-${field}`

  return (
    <>
      {answer === 'not-applicable' && (
        <div className="mt-4">
          <label htmlFor={id('justification')} className="block text-sm font-medium">
            Why does this not apply? <span className="font-normal text-muted">(required)</span>
          </label>
          <textarea
            id={id('justification')}
            required
            rows={2}
            maxLength={MAX_NOTE_LENGTH}
            value={note.justification}
            onChange={(event) => onChange({ justification: event.target.value })}
            aria-invalid={missing}
            aria-describedby={id('justification-help')}
            className={`${FIELD} mt-2 block py-2 leading-6`}
          />
          <p id={id('justification-help')} className="mt-2 text-sm leading-6 text-muted">
            {missing && (
              <span className="flex items-start gap-1.5 text-ink">
                <CircleAlert
                  aria-hidden
                  className="mt-1 size-4 shrink-0"
                  style={{ color: 'var(--moderate)' }}
                />
                Counts as unanswered until you give a reason of at least {MIN_JUSTIFICATION}{' '}
                characters.
              </span>
            )}
            {isClause &&
              'ISO 27001 does not allow Clauses 4 to 10 to be excluded if you claim conformity with the standard.'}
          </p>
        </div>
      )}

      <details open={startsOpen} className="group mt-4 text-sm">
        <summary className="-mx-2 inline-flex min-h-9 cursor-pointer list-none items-center gap-1.5 rounded-md px-2 text-muted transition-colors hover:bg-raised hover:text-ink [&::-webkit-details-marker]:hidden">
          <ChevronRight
            aria-hidden
            className="size-4 transition-transform group-open:rotate-90"
          />
          Evidence, owner and due date (optional)
        </summary>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor={id('evidence')} className="block font-medium">
              Evidence or notes
            </label>
            <textarea
              id={id('evidence')}
              rows={2}
              maxLength={MAX_NOTE_LENGTH}
              value={note.evidence}
              onChange={(event) => onChange({ evidence: event.target.value })}
              className={`${FIELD} mt-2 block py-2 leading-6`}
            />
          </div>
          <div>
            <label htmlFor={id('owner')} className="block font-medium">
              Owner
            </label>
            <input
              id={id('owner')}
              maxLength={80}
              value={note.owner}
              onChange={(event) => onChange({ owner: event.target.value })}
              className={`${FIELD} mt-2 h-11`}
            />
          </div>
          <div>
            <label htmlFor={id('dueDate')} className="block font-medium">
              Target due date
            </label>
            <input
              id={id('dueDate')}
              type="date"
              value={note.dueDate}
              onChange={(event) => onChange({ dueDate: event.target.value })}
              className={`${FIELD} mt-2 h-11`}
            />
          </div>
        </div>
      </details>
    </>
  )
}
