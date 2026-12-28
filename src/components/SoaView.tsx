import { ArrowLeft, CircleAlert, Download } from 'lucide-react'
import { useState } from 'react'
import { CONTROLS, controlsIn, THEMES } from '../data/controls'
import { ANSWERS } from '../data/options'
import { useTranslation } from '../i18n'
import { soaToCsv, type Delimiter, type Report } from '../lib/csv'
import { download, filename } from '../lib/download'
import { formatArticle } from '../lib/references'
import { checkScope } from '../lib/scope'
import { isReason, MIN_JUSTIFICATION } from '../lib/scoring'
import { buildSoa, type ControlDecision } from '../lib/soa'
import { MAX_NOTE_LENGTH } from '../lib/storage'
import type { Answer, ControlEntry, ControlId } from '../types'
import { Button } from './Button'
import { FIELD } from './fields'
import { ProgressBar } from './ProgressBar'

type Filter = 'all' | 'open' | 'excluded'

const FILTERS: Record<Filter, (control: ControlDecision) => boolean> = {
  all: () => true,
  open: (control) => !control.decided,
  excluded: (control) => control.status === 'not-applicable',
}

interface SoaViewProps {
  report: Report
  delimiter: Delimiter
  onChange: (controlId: ControlId, patch: Partial<ControlEntry>) => void
  onBack: () => void
}

export function SoaView({ report, delimiter, onChange, onBack }: SoaViewProps) {
  const i18n = useTranslation()
  const { t } = i18n
  const soa = buildSoa(report.answers, report.notes, report.controls)
  const decided = soa.filter((control) => control.decided).length
  const inScope = checkScope(report.profile).status !== 'out'

  // The list is fixed when a filter is chosen. Otherwise a control would vanish while someone is
  // still typing its reason.
  const [shown, setShown] = useState<{ filter: Filter; ids: ControlId[] }>({
    filter: 'all',
    ids: CONTROLS,
  })
  const show = (filter: Filter) =>
    setShown({ filter, ids: soa.filter(FILTERS[filter]).map(({ id }) => id) })

  return (
    <>
      <Button variant="quiet" className="-ml-4" onClick={onBack}>
        <ArrowLeft aria-hidden className="size-4" />
        {t.soa.back}
      </Button>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-x-8 gap-y-5">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{t.soa.title}</h1>
          <p className="mt-2 leading-7 text-muted">
            {t.soa.intro(CONTROLS.length)} {t.soa.names}
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() =>
            download(
              filename(report.profile.companyName, 'soa.csv'),
              soaToCsv(report, i18n, delimiter),
              'text/csv',
            )
          }
        >
          <Download aria-hidden className="size-4" />
          {t.report.soaCsv}
        </Button>
      </div>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-t border-line pt-5">
        <div className="w-full max-w-xs">
          <p className="mb-2 text-sm text-muted tabular-nums">
            {t.soa.decided(decided, CONTROLS.length)}
          </p>
          <ProgressBar value={decided} total={CONTROLS.length} />
        </div>
        <div role="group" aria-label={t.soa.filter} className="flex flex-wrap gap-2 print:hidden">
          {(Object.keys(FILTERS) as Filter[]).map((filter) => (
            <Button
              key={filter}
              aria-pressed={shown.filter === filter}
              onClick={() => show(filter)}
              className={shown.filter === filter ? 'border-ink bg-raised' : 'text-muted'}
            >
              {t.soa.filters[filter]}
              <span className="tabular-nums">{soa.filter(FILTERS[filter]).length}</span>
            </Button>
          ))}
        </div>
      </div>

      {shown.ids.length === 0 && (
        <p className="mt-6 rounded-lg border border-line bg-panel p-6 leading-7">
          {t.soa.empty[shown.filter]}
        </p>
      )}

      {THEMES.map((theme) => {
        const controls = soa.filter(
          ({ id }) => shown.ids.includes(id) && controlsIn(theme).includes(id),
        )
        if (controls.length === 0) return null
        return (
          <section key={theme} aria-labelledby={`theme-${theme}`} className="mt-8">
            <h2 id={`theme-${theme}`} className="text-lg font-semibold">
              {t.soa.themes[theme]}
            </h2>
            <ul className="mt-3 divide-y divide-line rounded-lg border border-line bg-panel">
              {controls.map((control) => (
                <ControlRow
                  key={control.id}
                  control={control}
                  entry={report.controls[control.id]}
                  inScope={inScope}
                  onChange={(patch) => onChange(control.id, patch)}
                />
              ))}
            </ul>
          </section>
        )
      })}
    </>
  )
}

interface ControlRowProps {
  control: ControlDecision
  entry: ControlEntry | undefined
  inScope: boolean
  onChange: (patch: Partial<ControlEntry>) => void
}

function ControlRow({ control, entry, inScope, onChange }: ControlRowProps) {
  const { lang, t } = useTranslation()
  const { id, nis2, derived, status, reason } = control
  const excluded = status === 'not-applicable'
  const missing = excluded && !isReason(reason)
  const warning = missing
    ? t.soa.reasonMissing(MIN_JUSTIFICATION)
    : excluded && inScope && nis2.length > 0
      ? t.soa.nis2Warning
      : null
  const warningId = `${id}-warning`

  return (
    <li className="grid break-inside-avoid gap-x-5 gap-y-3 p-4 md:grid-cols-[1fr_16rem_minmax(0,1fr)] md:items-start">
      <div>
        <p className="font-medium">
          <span className="mr-2 font-mono text-sm font-normal text-muted">{id}</span>
          {t.controls[id]}
        </p>
        <p className="mt-0.5 text-xs leading-5 text-muted">
          {[
            nis2.length > 0 &&
              `NIS2 ${nis2.map((article) => formatArticle(article, lang)).join(', ')}`,
            control.questions.map((question) => question.id).join(', '),
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>
      </div>
      <select
        aria-label={t.soa.status(id)}
        value={entry?.status ?? ''}
        onChange={(event) => onChange({ status: (event.target.value || null) as Answer | null })}
        className={`${FIELD} h-10 text-sm! ${status ? '' : 'text-muted'}`}
      >
        <option value="">
          {derived ? t.soa.fromAnswers(t.answers[derived]) : t.soa.toDecide}
        </option>
        {ANSWERS.map((answer) => (
          <option key={answer} value={answer}>
            {t.answers[answer]}
          </option>
        ))}
      </select>
      <div>
        <input
          aria-label={t.soa.reason(id)}
          aria-invalid={missing}
          aria-describedby={warning ? warningId : undefined}
          // A reason from the questionnaire shows here until the visitor writes another one.
          placeholder={reason || (excluded ? t.soa.reasonRequired : t.soa.reasonHint)}
          value={entry?.reason ?? ''}
          maxLength={MAX_NOTE_LENGTH}
          onChange={(event) => onChange({ reason: event.target.value })}
          className={`${FIELD} h-10 text-sm!`}
        />
        {warning && (
          <p id={warningId} className="mt-1.5 flex items-start gap-1.5 text-sm leading-5">
            <CircleAlert
              aria-hidden
              className="mt-0.5 size-4 shrink-0"
              style={{ color: 'var(--moderate)' }}
            />
            {warning}
          </p>
        )}
      </div>
    </li>
  )
}
