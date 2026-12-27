import { ANSWERS } from '../data/options'
import type { Answer, Note, Question } from '../types'
import { InfoTip } from './InfoTip'
import { NoteFields } from './NoteFields'
import { ANSWER_STYLE, ControlRefs } from './status'

interface QuestionCardProps {
  question: Question
  answer: Answer | undefined
  note: Note | undefined
  onAnswer: (answer: Answer) => void
  onNote: (patch: Partial<Note>) => void
}

export function QuestionCard({ question, answer, note, onAnswer, onNote }: QuestionCardProps) {
  const titleId = `${question.id}-title`
  const textId = `${question.id}-text`

  return (
    <article
      id={question.id}
      className="relative scroll-mt-6 rounded-lg border border-line bg-panel p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 id={titleId} className="pt-1 leading-6 font-semibold">
          {question.title}
        </h2>
        <InfoTip label={`Why it matters: ${question.title}`}>{question.help}</InfoTip>
      </div>
      <p id={textId} className="mt-2 max-w-2xl leading-7">
        {question.text}
      </p>
      <div className="mt-2">
        <ControlRefs nis2={question.nis2} iso={question.iso} />
      </div>

      <div
        role="radiogroup"
        aria-labelledby={titleId}
        aria-describedby={textId}
        className="mt-5 grid grid-cols-2 gap-2 lg:grid-cols-4"
      >
        {(Object.keys(ANSWERS) as Answer[]).map((value) => {
          const { icon: Icon, color } = ANSWER_STYLE[value]
          const checked = answer === value
          return (
            <label
              key={value}
              className={`relative flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${checked ? '' : 'border-line-strong text-muted hover:bg-raised hover:text-ink'}`}
              style={
                checked
                  ? {
                      borderColor: color,
                      backgroundColor: `color-mix(in srgb, ${color} 14%, transparent)`,
                    }
                  : undefined
              }
            >
              <input
                type="radio"
                name={question.id}
                value={value}
                checked={checked}
                onChange={() => onAnswer(value)}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
              <Icon
                aria-hidden
                className="size-4 shrink-0"
                style={checked ? { color } : undefined}
              />
              {ANSWERS[value].label}
            </label>
          )
        })}
      </div>

      <NoteFields question={question} answer={answer} note={note} onChange={onNote} />
    </article>
  )
}
