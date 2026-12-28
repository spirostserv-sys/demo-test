import { ChevronRight, CircleAlert } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from '../i18n'
import { isReason, MIN_JUSTIFICATION } from '../lib/scoring'
import { EMPTY_NOTE, MAX_NAME_LENGTH, MAX_NOTE_LENGTH } from '../lib/storage'
import type { Answer, Note, Question } from '../types'
import { FIELD } from './fields'

interface NoteFieldsProps {
  question: Question
  answer: Answer | undefined
  note: Note | undefined
  onChange: (patch: Partial<Note>) => void
}

export function NoteFields({ question, answer, note = EMPTY_NOTE, onChange }: NoteFieldsProps) {
  const { t } = useTranslation()
  // Only the first render decides. Clearing a field must not close the section while someone types.
  const [startsOpen] = useState(Boolean(note.evidence || note.owner || note.dueDate))
  const missing = !isReason(note.justification)
  const isClause = question.iso.some((ref) => ref.startsWith('Clause'))
  const id = (field: string) => `${question.id}-${field}`

  return (
    <>
      {answer === 'not-applicable' && (
        <div className="mt-4">
          <label htmlFor={id('justification')} className="block text-sm font-medium">
            {t.assessment.justification}{' '}
            <span className="font-normal text-muted">{t.assessment.required}</span>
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
                {t.assessment.justificationMissing(MIN_JUSTIFICATION)}
              </span>
            )}
            {isClause && t.assessment.clause}
          </p>
        </div>
      )}

      <details open={startsOpen} className="group mt-4 text-sm">
        <summary className="-mx-2 inline-flex min-h-9 cursor-pointer list-none items-center gap-1.5 rounded-md px-2 text-muted transition-colors hover:bg-raised hover:text-ink [&::-webkit-details-marker]:hidden">
          <ChevronRight
            aria-hidden
            className="size-4 transition-transform group-open:rotate-90"
          />
          {t.assessment.details}
        </summary>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor={id('evidence')} className="block font-medium">
              {t.assessment.evidence}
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
              {t.assessment.owner}
            </label>
            <input
              id={id('owner')}
              maxLength={MAX_NAME_LENGTH}
              value={note.owner}
              onChange={(event) => onChange({ owner: event.target.value })}
              className={`${FIELD} mt-2 h-11`}
            />
          </div>
          <div>
            <label htmlFor={id('dueDate')} className="block font-medium">
              {t.assessment.dueDate}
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
