import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { DOMAINS, QUESTIONS } from '../data/questions'
import { useTranslation } from '../i18n'
import { countAnswered, isAnswered, questionsIn } from '../lib/scoring'
import type { Answer, Answers, Note, Notes } from '../types'
import { Button } from './Button'
import { ProgressBar } from './ProgressBar'
import { QuestionCard } from './QuestionCard'

interface AssessmentViewProps {
  answers: Answers
  notes: Notes
  domainIndex: number
  onAnswer: (questionId: string, answer: Answer) => void
  onNote: (questionId: string, patch: Partial<Note>) => void
  onSelectDomain: (index: number) => void
  onShowResults: () => void
}

export function AssessmentView({
  answers,
  notes,
  domainIndex,
  onAnswer,
  onNote,
  onSelectDomain,
  onShowResults,
}: AssessmentViewProps) {
  const { t } = useTranslation()
  const domain = DOMAINS[domainIndex]
  const answered = countAnswered(QUESTIONS, answers, notes)
  const remaining = QUESTIONS.length - answered
  const isLast = domainIndex === DOMAINS.length - 1

  function goToFirstUnanswered() {
    const question = QUESTIONS.find(({ id }) => !isAnswered(id, answers, notes))
    if (!question) return
    const index = DOMAINS.indexOf(question.domain)
    if (index !== domainIndex) onSelectDomain(index)
    // Wait for the other domain to render before scrolling to its question.
    setTimeout(() => {
      const card = document.getElementById(question.id)
      card?.scrollIntoView({ block: 'start' })
      // An answered but still open question is one that lacks its reason.
      const field = answers[question.id] ? 'textarea' : 'input'
      card?.querySelector<HTMLElement>(field)?.focus({ preventScroll: true })
    })
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[17rem_1fr] lg:gap-12">
      <aside className="lg:sticky lg:top-8 lg:self-start">
        <div className="flex items-baseline justify-between text-sm">
          <span className="font-medium">{t.assessment.progress}</span>
          <span className="text-muted tabular-nums">
            {t.assessment.answered(answered, QUESTIONS.length)}
          </span>
        </div>
        <div className="mt-2">
          <ProgressBar value={answered} total={QUESTIONS.length} />
        </div>

        <nav aria-label={t.assessment.domains} className="mt-5">
          <ol className="grid grid-cols-5 gap-1.5 lg:grid-cols-1 lg:gap-1">
            {DOMAINS.map((item, index) => {
              const questions = questionsIn(item)
              const done = countAnswered(questions, answers, notes)
              const complete = done === questions.length
              const current = index === domainIndex
              return (
                <li key={item}>
                  <button
                    type="button"
                    onClick={() => onSelectDomain(index)}
                    aria-current={current ? 'step' : undefined}
                    aria-label={`${t.domains[item].name}, ${t.assessment.answered(done, questions.length)}`}
                    className={`flex min-h-11 w-full items-center justify-center gap-3 rounded-md border px-2 py-2 text-left text-sm transition-colors lg:justify-between lg:px-3 ${
                      current
                        ? 'border-line-strong bg-raised font-medium text-ink'
                        : 'border-line text-muted hover:bg-raised hover:text-ink lg:border-transparent'
                    }`}
                  >
                    <span className="hidden lg:inline">{t.domains[item].name}</span>
                    {complete ? (
                      <Check aria-hidden className="size-4 shrink-0 text-strong" strokeWidth={2.5} />
                    ) : (
                      <span className="shrink-0 tabular-nums">
                        {done}/{questions.length}
                      </span>
                    )}
                  </button>
                </li>
              )
            })}
          </ol>
        </nav>
      </aside>

      <section>
        <p className="text-sm text-muted">
          {t.assessment.domain(domainIndex + 1, DOMAINS.length)}
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{t.domains[domain].name}</h1>
        <p className="mt-2 leading-7 text-muted">{t.domains[domain].description}</p>

        <div className="mt-6 space-y-4">
          {questionsIn(domain).map((question) => (
            <QuestionCard
              key={question.id}
              question={question}
              answer={answers[question.id]}
              note={notes[question.id]}
              onAnswer={(answer) => onAnswer(question.id, answer)}
              onNote={(patch) => onNote(question.id, patch)}
            />
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          {domainIndex > 0 ? (
            <Button onClick={() => onSelectDomain(domainIndex - 1)}>
              <ArrowLeft aria-hidden className="size-4" />
              {t.back}
            </Button>
          ) : (
            <span />
          )}
          <div className="flex flex-wrap items-center gap-3">
            {!isLast && (
              <Button
                variant={remaining === 0 ? 'secondary' : 'primary'}
                onClick={() => onSelectDomain(domainIndex + 1)}
              >
                {t.assessment.next(t.domains[DOMAINS[domainIndex + 1]].short)}
                <ArrowRight aria-hidden className="size-4" />
              </Button>
            )}
            {remaining === 0 && (
              <Button variant="primary" onClick={onShowResults}>
                {t.assessment.viewResults}
                <ArrowRight aria-hidden className="size-4" />
              </Button>
            )}
            {isLast && remaining > 0 && (
              <Button variant="primary" onClick={goToFirstUnanswered}>
                {t.assessment.nextUnanswered(remaining)}
              </Button>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
