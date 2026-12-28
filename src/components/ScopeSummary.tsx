import { CircleSlash, Landmark, ShieldAlert, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { SECTORS } from '../data/sectors'
import { useTranslation } from '../i18n'
import { formatArticle, greekLawArticle } from '../lib/references'
import { checkScope, type ScopeStatus } from '../lib/scope'
import type { Profile } from '../types'

const ICONS: Record<ScopeStatus, LucideIcon> = {
  essential: ShieldAlert,
  important: Landmark,
  out: CircleSlash,
}

/** The result is a legal category and not a rating, so it uses no status colour. */
export function ScopeSummary({ profile, compact }: { profile: Profile; compact?: boolean }) {
  const { lang, t } = useTranslation()
  const { status, size, annex, reason, basis, notes } = checkScope(profile)
  const sector = SECTORS[profile.sector]
  const Icon = ICONS[status]
  const raised = size !== profile.size

  return (
    <>
      <p className="flex items-center gap-2.5 text-lg leading-7 font-semibold">
        <Icon aria-hidden className="size-5 shrink-0" />
        {t.scope.status[status]}
      </p>
      <p className="mt-2 max-w-2xl text-sm leading-6">
        {t.scope.reasons[reason](t.sizes[size].label, annex ?? '')}
        {status === 'out' && ` ${t.scope.useIso}`}
      </p>
      <dl
        className={`mt-4 grid gap-x-8 gap-y-3 text-sm leading-6 ${compact ? 'sm:grid-cols-3 print:grid-cols-3' : ''}`}
      >
        <Fact label={t.scope.sector}>
          {t.sectors[profile.sector].label}
          <span className="block text-muted">
            {sector.annex && sector.point
              ? t.scope.annex(sector.annex, sector.point)
              : t.scope.notListed}
          </span>
        </Fact>
        <Fact label={t.scope.sizeClass}>
          {t.sizes[size].label}
          <span className="block text-muted">
            {raised ? t.scope.raised : t.sizes[size].staff}
          </span>
        </Fact>
        <Fact label={t.scope.basis}>
          {basis.map((article) => formatArticle(article, lang)).join(', ')}
          <span className="block text-muted">{t.scope.directive}</span>
          {t.greek && (
            <>
              {basis.map(greekLawArticle).join(', ')}
              <span className="block text-muted">{t.greek.law}</span>
            </>
          )}
        </Fact>
      </dl>
      {!compact && notes.length > 0 && (
        <ul className="mt-4 space-y-2 border-t border-line pt-4 text-sm leading-6 text-muted">
          {notes.map((note) => (
            <li key={note}>{t.scope.notes[note]}</li>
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
