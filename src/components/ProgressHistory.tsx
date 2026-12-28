import { ArrowDown, ArrowUp, Minus } from 'lucide-react'
import { useTranslation } from '../i18n'
import { formatDate } from '../lib/format'
import type { Snapshot } from '../types'

/** Newest first. A table instead of a line chart, because most companies will have a few entries. */
export function ProgressHistory({ history }: { history: Snapshot[] }) {
  const { lang, t } = useTranslation()
  const columns = t.report.progressColumns
  const heading = 'border-b border-line px-4 py-3 text-left text-sm font-medium text-muted'
  const cell = 'px-4 py-3 tabular-nums'

  return (
    // Focusable, so that a keyboard can scroll it on a narrow screen.
    <div
      tabIndex={0}
      role="region"
      aria-labelledby="progress-heading"
      className="mt-4 overflow-x-auto rounded-lg border border-line bg-panel print:overflow-visible"
    >
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th scope="col" className={heading}>
              {columns.date}
            </th>
            <th scope="col" className={heading}>
              {columns.score}
            </th>
            <th scope="col" className={heading}>
              {columns.change}
            </th>
            <th scope="col" className={heading}>
              {columns.gaps}
            </th>
            <th scope="col" className={heading}>
              {columns.high}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {history
            .map((snapshot, index) => ({ snapshot, previous: history[index - 1] }))
            .reverse()
            .map(({ snapshot, previous }) => (
              <tr key={snapshot.date}>
                <th scope="row" className={`${cell} text-left font-medium whitespace-nowrap`}>
                  {formatDate(snapshot.date, lang, 'short')}
                </th>
                <td className={`${cell} font-semibold`}>{snapshot.percent}%</td>
                <td className={`${cell} whitespace-nowrap`}>
                  {previous && <Change difference={snapshot.percent - previous.percent} />}
                </td>
                <td className={cell}>{snapshot.gaps}</td>
                <td className={cell}>{snapshot.highGaps}</td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  )
}

function Change({ difference }: { difference: number }) {
  const { t } = useTranslation()
  const Icon = difference > 0 ? ArrowUp : difference < 0 ? ArrowDown : Minus
  const color =
    difference > 0 ? 'var(--strong)' : difference < 0 ? 'var(--critical)' : 'var(--muted)'
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon aria-hidden className="size-3.5" style={{ color }} strokeWidth={2.5} />
      {difference > 0 ? '+' : difference < 0 ? '−' : ''}
      {t.report.points(Math.abs(difference))}
    </span>
  )
}
