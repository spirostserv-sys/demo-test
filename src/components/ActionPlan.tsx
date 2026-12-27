import { formatDate } from '../lib/format'
import type { Gap } from '../lib/scoring'
import type { Notes } from '../types'
import { AnswerStatus, ControlRefs, PriorityTag } from './status'

/**
 * A normal table from the `md` breakpoint up and on paper; stacked rows on phones. The explicit
 * roles keep it a table for screen readers, because changing `display` can remove those semantics.
 */
export function ActionPlan({ gaps, notes }: { gaps: Gap[]; notes: Notes }) {
  if (gaps.length === 0) {
    return (
      <p className="mt-4 rounded-lg border border-line bg-panel p-6 leading-7">
        No open gaps. Every applicable control is implemented. Keep your evidence up to date and
        repeat the assessment after major changes.
      </p>
    )
  }

  const heading = 'border-b border-line px-4 py-3 text-left text-sm font-medium text-muted'
  const cell =
    'block px-4 pt-3 align-top md:table-cell md:border-b md:border-line md:py-4 print:table-cell print:border-b print:border-line print:py-2.5'

  return (
    <div className="mt-4 overflow-hidden rounded-lg border border-line bg-panel print:overflow-visible print:rounded-none print:border-x-0 print:border-b-0">
      <table role="table" className="block w-full md:table print:table">
        <thead role="rowgroup" className="hidden md:table-header-group print:table-header-group">
          <tr role="row">
            <th role="columnheader" scope="col" className={heading}>
              Priority
            </th>
            <th role="columnheader" scope="col" className={`${heading} w-[34%]`}>
              Gap
            </th>
            <th role="columnheader" scope="col" className={heading}>
              Status
            </th>
            <th role="columnheader" scope="col" className={`${heading} w-[46%]`}>
              What to do
            </th>
          </tr>
        </thead>
        <tbody role="rowgroup" className="block md:table-row-group print:table-row-group">
          {gaps.map(({ question, domain, answer, priority }) => {
            const note = notes[question.id]
            return (
              <tr
                key={question.id}
                role="row"
                className="block break-inside-avoid border-b border-line py-2 last:border-b-0 md:table-row md:[&:last-child>td]:border-b-0 print:table-row"
              >
                <td role="cell" className={cell}>
                  <PriorityTag priority={priority} />
                </td>
                <td role="cell" className={cell}>
                  <p className="font-medium">{question.title}</p>
                  <p className="mt-0.5 mb-2 text-sm leading-5 text-muted">{domain.name}</p>
                  <ControlRefs nis2={question.nis2} iso={question.iso} />
                </td>
                <td role="cell" className={cell}>
                  <AnswerStatus answer={answer} />
                  {note?.owner && (
                    <p className="mt-1.5 text-sm leading-5 wrap-anywhere text-muted">{note.owner}</p>
                  )}
                  {note?.dueDate && (
                    <p className="mt-0.5 text-sm leading-5 whitespace-nowrap text-muted">
                      Due {formatDate(note.dueDate, 'short')}
                    </p>
                  )}
                </td>
                <td role="cell" className={`${cell} pb-3`}>
                  <ol className="list-decimal space-y-1 pl-5 text-sm leading-6 marker:text-muted">
                    {question.remediation.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  {note?.evidence && (
                    <p className="mt-2 text-sm leading-6 wrap-anywhere text-muted">
                      <span className="font-medium">Notes:</span> {note.evidence}
                    </p>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
