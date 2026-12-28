import { ANSWERS } from '../data/options'
import { useTranslation } from '../i18n'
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
  const { t } = useTranslation()
  const { title, text, help } = t.questions[question.id]
  const duty = t.greek?.duties[question.id]
  const titleId = `${question.id}-title`
  const textId = `${question.id}-text`

  return (
    <article
      id={question.id}
      className="relative scroll-mt-6 rounded-lg border border-line bg-panel p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 id={titleId} className="pt-1 leading-6 font-semibold">
          {title}
        </h2>
        <InfoTip label={t.assessment.why(title)}>
          {help}
          {duty && <span className="mt-3 block">{duty}</span>}
          {question.enisa.length > 0 && (
            <span className="mt-3 block text-muted">
              {t.assessment.moreDetail(question.enisa)}
              {t.greek && question.national.length > 0 && (
                <> {t.greek.authorityTool(question.national.join(', '))}</>
              )}
            </span>
          )}
        </InfoTip>
      </div>
      <p id={textId} className="mt-2 max-w-2xl leading-7">
        {text}
      </p>
      <div className="mt-2">
        <ControlRefs question={question} />
      </div>

      <div
        role="radiogroup"
        aria-labelledby={titleId}
        aria-describedby={textId}
        className="mt-5 grid grid-cols-2 gap-2 lg:grid-cols-4"
      >
        {ANSWERS.map((value) => {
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
              {t.answers[value]}
            </label>
          )
        })}
      </div>

      <NoteFields question={question} answer={answer} note={note} onChange={onNote} />
    </article>
  )
}
