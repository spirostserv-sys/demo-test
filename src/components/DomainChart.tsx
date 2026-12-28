import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ReferenceLine,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
  type YAxisTickContentProps,
} from 'recharts'
import { ANSWERS, LEVEL_MINIMUM } from '../data/options'
import { useTranslation, type Dictionary } from '../i18n'
import type { DomainResult } from '../lib/scoring'
import type { RiskLevel } from '../types'
import { LEVEL_STYLE } from './status'

const levelLabel = (level: RiskLevel | null, t: Dictionary) =>
  level ? t.levels[level].label : t.notScored
const percentLabel = (percent: number | null, t: Dictionary) =>
  percent === null ? t.report.none : `${percent}%`

export function DomainChart({ domains }: { domains: DomainResult[] }) {
  const { t } = useTranslation()
  const rows = domains.map((result) => ({
    ...result,
    name: t.domains[result.domain].short,
    value: result.percent ?? 0,
    label: percentLabel(result.percent, t),
    fill: result.level ? LEVEL_STYLE[result.level].color : 'var(--line-strong)',
  }))

  // Two-line axis label: the level is written out, so the chart also reads without colour.
  const renderTick = ({ x, y, index }: YAxisTickContentProps) => {
    const row = rows[index]
    return (
      <text x={x} y={y} textAnchor="end" fontSize={13}>
        <tspan x={x} dy="-0.25em" fill="var(--ink)" fontWeight={500}>
          {row.name}
        </tspan>
        <tspan x={x} dy="1.35em" fill="var(--muted)" fontSize={12}>
          {levelLabel(row.level, t)}
        </tspan>
      </text>
    )
  }

  return (
    <>
      <div aria-hidden>
        <BarChart
          responsive
          layout="vertical"
          data={rows}
          barSize={16}
          margin={{ top: 24, right: 44, bottom: 0, left: 0 }}
          accessibilityLayer={false}
          style={{ width: '100%', height: 320 }}
        >
          <CartesianGrid horizontal={false} stroke="var(--line)" />
          <XAxis
            type="number"
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            unit="%"
            axisLine={false}
            tickLine={false}
            tick={{ fill: 'var(--muted)', fontSize: 12 }}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={142}
            interval={0}
            axisLine={{ stroke: 'var(--line-strong)' }}
            tickLine={false}
            tick={renderTick}
          />
          <Tooltip
            cursor={{ fill: 'var(--raised)', fillOpacity: 0.6, stroke: 'none' }}
            isAnimationActive={false}
            content={DomainTooltip}
          />
          {/* Recharts drops the label of a zero-width bar, hence the invisible minimum size. */}
          <Bar dataKey="value" radius={[0, 4, 4, 0]} minPointSize={0.01} isAnimationActive={false}>
            {/* The outline in the panel colour keeps a value readable where it meets the 80% line. */}
            <LabelList
              dataKey="label"
              position="right"
              fill="var(--ink)"
              stroke="var(--panel)"
              strokeWidth={6}
              style={{ paintOrder: 'stroke' }}
              fontSize={13}
              fontWeight={600}
            />
          </Bar>
          <ReferenceLine
            x={LEVEL_MINIMUM.strong}
            stroke="var(--muted)"
            strokeWidth={1.5}
            strokeDasharray="6 4"
            label={{
              value: `${t.levels.strong.label}: ${LEVEL_MINIMUM.strong}%`,
              position: 'top',
              fill: 'var(--muted)',
              fontSize: 12,
            }}
          />
        </BarChart>
      </div>

      {/* The wrapper hides it, because a table ignores the tiny width of `sr-only` itself. */}
      <div className="sr-only">
        <table>
          <caption>{t.report.chartCaption}</caption>
          <thead>
            <tr>
              <th scope="col">{t.report.chartColumns.domain}</th>
              <th scope="col">{t.report.chartColumns.score}</th>
              <th scope="col">{t.report.chartColumns.level}</th>
            </tr>
          </thead>
          <tbody>
            {domains.map(({ domain, percent, level }) => (
              <tr key={domain}>
                <th scope="row">{t.domains[domain].name}</th>
                <td>{percentLabel(percent, t)}</td>
                <td>{levelLabel(level, t)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

function DomainTooltip({ active, payload }: TooltipContentProps) {
  const { t } = useTranslation()
  const row = payload?.[0]?.payload as DomainResult | undefined
  if (!active || !row) return null
  return (
    <div className="rounded-md border border-line-strong bg-raised px-3 py-2 text-sm shadow-xl shadow-black/30">
      <p className="font-medium">{t.domains[row.domain].name}</p>
      <p className="mt-0.5 text-muted">
        {percentLabel(row.percent, t)}, {levelLabel(row.level, t)}
      </p>
      <ul className="mt-2 space-y-0.5">
        {ANSWERS.filter((answer) => row.counts[answer] > 0).map((answer) => (
          <li key={answer} className="flex justify-between gap-6">
            <span>{t.answers[answer]}</span>
            <span className="tabular-nums">{row.counts[answer]}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
