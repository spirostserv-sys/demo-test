import { ArrowRight, CircleAlert, Download, Pencil, Printer } from 'lucide-react'
import { CONTROLS } from '../data/controls'
import { ANSWERS, LEVEL_MINIMUM, RISK_LEVELS } from '../data/options'
import { QUESTIONS } from '../data/questions'
import { CONTENT_CHECKED, isContentStale, SOURCES } from '../data/sources'
import { useTranslation } from '../i18n'
import { actionPlanToCsv, soaToCsv, type Delimiter, type Report } from '../lib/csv'
import { download, filename } from '../lib/download'
import { formatDate } from '../lib/format'
import { assess } from '../lib/scoring'
import { buildSoa } from '../lib/soa'
import type { Priority, RiskLevel, Snapshot } from '../types'
import { ActionPlan } from './ActionPlan'
import { Button } from './Button'
import { DomainChart } from './DomainChart'
import { ProgressBar } from './ProgressBar'
import { ProgressHistory } from './ProgressHistory'
import { ScopeSummary } from './ScopeSummary'
import { ScoreRing } from './ScoreRing'
import { AnswerStatus, ControlRefs, LEVEL_STYLE } from './status'

interface DashboardProps {
  report: Report
  history: Snapshot[]
  delimiter: Delimiter
  onChangeDelimiter: (delimiter: Delimiter) => void
  onEdit: () => void
  onOpenSoa: () => void
}

function levelRange(level: RiskLevel): string {
  const next = RISK_LEVELS[RISK_LEVELS.indexOf(level) + 1]
  return `${LEVEL_MINIMUM[level]}–${next ? LEVEL_MINIMUM[next] - 1 : 100}%`
}

export default function Dashboard(props: DashboardProps) {
  const { report, history, delimiter, onChangeDelimiter, onEdit, onOpenSoa } = props
  const { profile, answers, notes, controls } = report
  const i18n = useTranslation()
  const { lang, t } = i18n

  const result = assess(answers)
  const { level, gaps, counts } = result
  const color = level ? LEVEL_STYLE[level].color : 'var(--muted)'
  const gapCount = (priority: Priority) => gaps.filter((gap) => gap.priority === priority).length
  const excluded = QUESTIONS.filter(({ id }) => answers[id] === 'not-applicable')
  const decided = buildSoa(answers, notes, controls).filter((control) => control.decided).length
  const size = t.sizes[profile.size]

  const saveCsv = (suffix: string, content: string) =>
    download(filename(profile.companyName, suffix), content, 'text/csv')

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div>
          <p className="text-sm text-muted">{t.report.kicker}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight wrap-anywhere">
            {profile.companyName}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {t.report.subtitle(
              t.sectors[profile.sector].label,
              size.label,
              size.staff,
              formatDate(new Date(), lang),
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <Button variant="primary" onClick={() => window.print()}>
            <Printer aria-hidden className="size-4" />
            {t.report.print}
          </Button>
          {gaps.length > 0 && (
            <Button
              onClick={() =>
                saveCsv('gap-analysis.csv', actionPlanToCsv(report, i18n, delimiter))
              }
            >
              <Download aria-hidden className="size-4" />
              {t.report.planCsv}
            </Button>
          )}
          <Button onClick={() => saveCsv('soa.csv', soaToCsv(report, i18n, delimiter))}>
            <Download aria-hidden className="size-4" />
            {t.report.soaCsv}
          </Button>
          <Button variant="quiet" onClick={onEdit}>
            <Pencil aria-hidden className="size-4" />
            {t.report.edit}
          </Button>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-line pt-4 text-sm leading-6 text-muted print:mt-3 print:pt-3">
        <p className="max-w-2xl">{t.disclaimer}</p>
        <label className="flex max-w-full flex-wrap items-center gap-2 print:hidden">
          {t.report.csvFor}
          <select
            value={delimiter}
            onChange={(event) => onChangeDelimiter(event.target.value as Delimiter)}
            className="h-9 max-w-full rounded-md border border-line-strong bg-page px-2 text-ink"
          >
            <option value=";">{t.report.csvEurope}</option>
            <option value=",">{t.report.csvEnglish}</option>
          </select>
        </label>
      </div>

      {isContentStale() && (
        <p className="mt-4 flex max-w-3xl items-start gap-2 text-sm leading-6">
          <CircleAlert
            aria-hidden
            className="mt-1 size-4 shrink-0"
            style={{ color: 'var(--moderate)' }}
          />
          {t.report.stale(formatDate(CONTENT_CHECKED, lang))}
        </p>
      )}

      <section
        aria-labelledby="scope-heading"
        className="mt-6 rounded-lg border border-line bg-panel p-6 print:mt-4 print:p-4"
      >
        <h2 id="scope-heading" className="mb-2 text-sm font-medium text-muted">
          {t.scope.heading}
        </h2>
        <ScopeSummary profile={profile} compact />
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-[5fr_7fr] print:mt-3 print:grid-cols-[2fr_3fr]">
        <section
          aria-labelledby="score-heading"
          className="flex flex-col items-center rounded-lg border border-line bg-panel p-6 text-center print:p-4"
        >
          <h2 id="score-heading" className="self-start font-semibold">
            {t.report.overall}
          </h2>
          <div className="mt-5 print:mt-2">
            <ScoreRing percent={result.percent} color={color} />
          </div>
          {level && <LevelBadge level={level} />}
          <p className="mt-3 mb-5 max-w-sm text-sm leading-6 text-muted">
            {level
              ? result.levelCapped
                ? t.report.capped
                : t.levels[level].summary
              : t.report.nothingApplies}
          </p>
          <dl className="mt-auto grid w-full grid-cols-2 gap-x-6 gap-y-2 border-t border-line pt-4 text-left print:grid-cols-1 print:gap-y-1">
            {ANSWERS.map((answer) => (
              <div key={answer} className="flex items-center justify-between gap-2">
                <dt className="flex">
                  <AnswerStatus answer={answer} />
                </dt>
                <dd className="text-sm leading-none font-semibold tabular-nums">
                  {counts[answer]}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section
          aria-labelledby="domains-heading"
          className="flex min-w-0 flex-col rounded-lg border border-line bg-panel p-6 print:p-4"
        >
          <h2 id="domains-heading" className="font-semibold">
            {t.report.byDomain}
          </h2>
          <div className="mt-3">
            <DomainChart domains={result.domains} />
          </div>
          <ul
            aria-label={t.report.levelsByScore}
            className="mt-auto flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-4 text-sm max-lg:mt-4"
          >
            {RISK_LEVELS.map((item) => {
              const { icon: Icon, color: itemColor } = LEVEL_STYLE[item]
              return (
                <li key={item} className="flex items-center gap-1.5">
                  <Icon aria-hidden className="size-4" style={{ color: itemColor }} />
                  {t.levels[item].label}
                  <span className="text-muted">{levelRange(item)}</span>
                </li>
              )
            })}
          </ul>
        </section>
      </div>

      {result.percent !== null && (
        <section aria-labelledby="plan-heading" className="mt-10 print:mt-6">
          <h2 id="plan-heading" className="text-xl font-semibold tracking-tight">
            {t.report.plan}
          </h2>
          {gaps.length > 0 && (
            <p className="mt-1 text-muted">
              {t.report.planSummary(
                gaps.length,
                gapCount('high'),
                gapCount('medium'),
                gapCount('low'),
              )}
            </p>
          )}
          <ActionPlan gaps={gaps} notes={notes} />
        </section>
      )}

      <section
        aria-labelledby="soa-heading"
        className="mt-10 flex break-inside-avoid flex-wrap items-center justify-between gap-x-10 gap-y-5 rounded-lg border border-line bg-panel p-6 print:mt-6 print:p-4"
      >
        <div className="max-w-2xl flex-1 basis-80">
          <h2 id="soa-heading" className="text-xl font-semibold tracking-tight">
            {t.report.soa}
          </h2>
          <p className="mt-1 mb-4 leading-7 text-muted">
            {decided === CONTROLS.length
              ? t.report.soaDone(CONTROLS.length)
              : t.report.soaSummary(decided, CONTROLS.length)}
          </p>
          <ProgressBar value={decided} total={CONTROLS.length} />
        </div>
        <Button className="print:hidden" onClick={onOpenSoa}>
          {t.report.openSoa}
          <ArrowRight aria-hidden className="size-4" />
        </Button>
      </section>

      {history.length > 1 && (
        <section aria-labelledby="progress-heading" className="mt-10 print:mt-6">
          <h2 id="progress-heading" className="text-xl font-semibold tracking-tight">
            {t.report.progress}
          </h2>
          <p className="mt-1 text-muted">{t.report.progressHint}</p>
          <ProgressHistory history={history} />
        </section>
      )}

      {excluded.length > 0 && (
        <section aria-labelledby="excluded-heading" className="mt-10 print:mt-6">
          <h2 id="excluded-heading" className="text-xl font-semibold tracking-tight">
            {t.report.excluded}
          </h2>
          <p className="mt-1 text-muted">{t.report.excludedHint}</p>
          <ul className="mt-4 divide-y divide-line rounded-lg border border-line bg-panel">
            {excluded.map((question) => (
              <li
                key={question.id}
                className="grid break-inside-avoid gap-x-8 gap-y-2 p-4 sm:grid-cols-[34%_1fr] print:grid-cols-[34%_1fr]"
              >
                <div>
                  <p className="font-medium">{t.questions[question.id].title}</p>
                  <ControlRefs question={question} />
                </div>
                <p className="text-sm leading-6 wrap-anywhere">
                  {notes[question.id]?.justification}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section
        aria-labelledby="method-heading"
        className="mt-10 max-w-3xl break-inside-avoid text-sm leading-6 text-muted print:mt-6"
      >
        <h2 id="method-heading" className="font-semibold text-ink">
          {t.report.method}
        </h2>
        <p className="mt-2">
          {t.report.methodText(result.points, result.maxPoints, result.maxPoints / 2)}
        </p>
        <h2 className="mt-6 font-semibold text-ink">{t.report.sources}</h2>
        <ul className="mt-2 space-y-1">
          {SOURCES.map(({ id, url }) => (
            <li key={id}>
              {url ? (
                <a
                  href={url}
                  rel="noreferrer"
                  className="underline underline-offset-4 hover:text-ink"
                >
                  {t.sources[id]}
                </a>
              ) : (
                t.sources[id]
              )}
            </li>
          ))}
        </ul>
        <p className="mt-2">{t.report.sourcesChecked(formatDate(CONTENT_CHECKED, lang))}</p>
      </section>
    </>
  )
}

function LevelBadge({ level }: { level: RiskLevel }) {
  const { t } = useTranslation()
  const { icon: Icon, color } = LEVEL_STYLE[level]
  return (
    <p
      className="mt-5 inline-flex items-center gap-2 rounded-full print:mt-3 border px-4 py-1.5 font-medium"
      style={{
        borderColor: `color-mix(in srgb, ${color} 60%, transparent)`,
        backgroundColor: `color-mix(in srgb, ${color} 14%, transparent)`,
      }}
    >
      <Icon aria-hidden className="size-4.5" style={{ color }} />
      <span className="sr-only">{t.report.riskLevel}: </span>
      {t.levels[level].badge}
    </p>
  )
}
