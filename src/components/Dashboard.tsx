import { Download, Pencil, Printer } from 'lucide-react'
import { ANSWERS, COMPANY_SIZES, RISK_LEVELS, SECTORS } from '../data/options'
import { downloadActionPlan } from '../lib/csv'
import { assess } from '../lib/scoring'
import type { Answer, Answers, Priority, Profile, RiskLevel } from '../types'
import { ActionPlan } from './ActionPlan'
import { Button } from './Button'
import { DomainChart } from './DomainChart'
import { ScoreRing } from './ScoreRing'
import { AnswerStatus, LEVEL_STYLE } from './status'

interface DashboardProps {
  profile: Profile
  answers: Answers
  onEdit: () => void
}

const LEVELS = Object.keys(RISK_LEVELS) as RiskLevel[]

function levelRange(level: RiskLevel): string {
  const next = LEVELS[LEVELS.indexOf(level) + 1]
  return `${RISK_LEVELS[level].min}–${next ? RISK_LEVELS[next].min - 1 : 100}%`
}

export default function Dashboard({ profile, answers, onEdit }: DashboardProps) {
  const result = assess(answers)
  const { level, gaps, counts } = result
  const color = level ? LEVEL_STYLE[level].color : 'var(--muted)'
  const applicable = result.maxPoints / 2
  const gapCount = (priority: Priority) => gaps.filter((gap) => gap.priority === priority).length

  const size = COMPANY_SIZES[profile.size]
  const date = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div>
          <p className="text-sm text-muted">NIS2 & ISO 27001 readiness report</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight wrap-anywhere">
            {profile.companyName}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {SECTORS[profile.sector]}, {size.label.toLowerCase()} company (
            {size.staff.toLowerCase()}). Assessed on {date}.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <Button variant="quiet" onClick={onEdit}>
            <Pencil aria-hidden className="size-4" />
            Edit answers
          </Button>
          {gaps.length > 0 && (
            <Button onClick={() => downloadActionPlan(profile.companyName, gaps)}>
              <Download aria-hidden className="size-4" />
              Download CSV
            </Button>
          )}
          <Button variant="primary" onClick={() => window.print()}>
            <Printer aria-hidden className="size-4" />
            Print / Save as PDF
          </Button>
        </div>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-[5fr_7fr] print:mt-5 print:grid-cols-[2fr_3fr]">
        <section
          aria-labelledby="score-heading"
          className="flex flex-col items-center rounded-lg border border-line bg-panel p-6 text-center print:p-4"
        >
          <h2 id="score-heading" className="self-start font-semibold">
            Overall readiness
          </h2>
          <div className="mt-5 print:mt-2">
            <ScoreRing percent={result.percent} color={color} />
          </div>
          {level && <LevelBadge level={level} />}
          <p className="mt-3 mb-5 max-w-sm text-sm leading-6 text-muted">
            {level
              ? result.levelCapped
                ? 'The score alone would rate Strong, but at least one high-priority control has not been started.'
                : RISK_LEVELS[level].summary
              : 'Every question is marked Not Applicable, so there is nothing to score.'}
          </p>
          <dl className="mt-auto grid w-full grid-cols-2 gap-x-6 gap-y-2 border-t border-line pt-4 text-left print:grid-cols-1 print:gap-y-1">
            {(['implemented', 'in-progress', 'not-started', 'not-applicable'] as Answer[]).map(
              (answer) => (
                <div key={answer} className="flex items-center justify-between gap-2">
                  <dt className="flex">
                    <AnswerStatus answer={answer} />
                  </dt>
                  <dd className="text-sm leading-none font-semibold tabular-nums">{counts[answer]}</dd>
                </div>
              ),
            )}
          </dl>
        </section>

        <section
          aria-labelledby="domains-heading"
          className="flex min-w-0 flex-col rounded-lg border border-line bg-panel p-6 print:p-4"
        >
          <h2 id="domains-heading" className="font-semibold">
            Score by domain
          </h2>
          <div className="mt-3">
            <DomainChart domains={result.domains} />
          </div>
          <ul
            aria-label="Risk levels by score"
            className="mt-auto flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-4 text-sm max-lg:mt-4"
          >
            {LEVELS.map((item) => {
              const { icon: Icon, color: itemColor } = LEVEL_STYLE[item]
              return (
                <li key={item} className="flex items-center gap-1.5">
                  <Icon aria-hidden className="size-4" style={{ color: itemColor }} />
                  {RISK_LEVELS[item].label}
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
            Prioritised action plan
          </h2>
          {gaps.length > 0 && (
            <p className="mt-1 text-muted">
              {gaps.length} open {gaps.length === 1 ? 'gap' : 'gaps'}: {gapCount('high')} high,{' '}
              {gapCount('medium')} medium and {gapCount('low')} low priority.
            </p>
          )}
          <ActionPlan gaps={gaps} />
        </section>
      )}

      <section
        aria-labelledby="method-heading"
        className="mt-10 max-w-3xl break-inside-avoid text-sm leading-6 text-muted print:mt-6"
      >
        <h2 id="method-heading" className="font-semibold text-ink">
          How this is calculated
        </h2>
        <p className="mt-2">
          {ANSWERS.implemented.label} earns 2 points, {ANSWERS['in-progress'].label} 1 and{' '}
          {ANSWERS['not-started'].label} 0. This report counts {result.points} of {result.maxPoints}{' '}
          points across {applicable} applicable {applicable === 1 ? 'question' : 'questions'}.
          Priority combines how critical a control is with how far you have got. A Strong rating also
          requires that no high-priority gap is open.
        </p>
        <p className="mt-2">
          This is an educational self-assessment. It is not legal advice, an audit or proof of
          compliance with NIS2 or ISO 27001.
        </p>
      </section>
    </>
  )
}

function LevelBadge({ level }: { level: RiskLevel }) {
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
      <span className="sr-only">Risk level: </span>
      {RISK_LEVELS[level].label}
      {level === 'strong' ? ' posture' : ' risk'}
    </p>
  )
}
