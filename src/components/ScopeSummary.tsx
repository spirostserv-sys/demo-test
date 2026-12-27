import { CircleSlash, Landmark, ShieldAlert, type LucideIcon } from 'lucide-react'
import { COMPANY_SIZES, SECTORS } from '../data/sectors'
import { annexReference, checkScope, SCOPE_LABELS, type ScopeStatus } from '../lib/scope'
import type { ReactNode } from 'react'
import type { Profile } from '../types'

const ICONS: Record<ScopeStatus, LucideIcon> = {
  essential: ShieldAlert,
  important: Landmark,
  out: CircleSlash,
}

/** The result is a legal category and not a rating, so it uses no status colour. */
export function ScopeSummary({ profile, compact }: { profile: Profile; compact?: boolean }) {
  const { status, size, reason, basis, notes } = checkScope(profile)
  const Icon = ICONS[status]
  const raised = size !== profile.size

  return (
    <>
      <p className="flex items-center gap-2.5 text-lg leading-7 font-semibold">
        <Icon aria-hidden className="size-5 shrink-0" />
        {SCOPE_LABELS[status]}
      </p>
      <p className="mt-2 max-w-2xl text-sm leading-6">
        {reason}
        {status === 'out' && ' Use ISO 27001 voluntarily.'}
      </p>
      <dl
        className={`mt-4 grid gap-x-8 gap-y-3 text-sm leading-6 ${compact ? 'sm:grid-cols-3 print:grid-cols-3' : ''}`}
      >
        <Fact label="Sector">
          {SECTORS[profile.sector].label}
          <span className="block text-muted">{annexReference(profile)}</span>
        </Fact>
        <Fact label="Size class">
          {COMPANY_SIZES[size].label}
          <span className="block text-muted">
            {raised ? 'Raised by turnover and balance sheet' : COMPANY_SIZES[size].staff}
          </span>
        </Fact>
        <Fact label="Legal basis">
          <span className="font-mono text-xs leading-6">{basis.join(', ')}</span>
          <span className="block text-muted">Directive (EU) 2022/2555</span>
        </Fact>
      </dl>
      {!compact && notes.length > 0 && (
        <ul className="mt-4 space-y-2 border-t border-line pt-4 text-sm leading-6 text-muted">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
    </>
  )
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium text-muted">{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}
