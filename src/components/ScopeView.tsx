import { ArrowLeft, ArrowRight } from 'lucide-react'
import { FINANCIALS, SPECIAL_CASES } from '../data/sectors'
import { useTranslation } from '../i18n'
import type { Financials, Profile, SpecialCase } from '../types'
import { Button } from './Button'
import { CHOICE, FIELD } from './fields'
import { ScopeSummary } from './ScopeSummary'

interface ScopeViewProps {
  profile: Profile
  onChange: (patch: Partial<Profile>) => void
  onBack: () => void
  onContinue: () => void
}

export function ScopeView({ profile, onChange, onBack, onContinue }: ScopeViewProps) {
  const { t } = useTranslation()

  function toggle(item: SpecialCase, checked: boolean) {
    const others = profile.special.filter((other) => other !== item)
    onChange({ special: checked ? [...others, item] : others })
  }

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl wrap-anywhere">
        {t.scope.title(profile.companyName)}
      </h1>
      <p className="mt-2 max-w-2xl leading-7 text-muted">
        {t.scope.intro}
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_26rem] lg:gap-12">
        <section aria-label={t.scope.details}>
          <label htmlFor="financials" className="block font-semibold">
            {t.scope.financials}
          </label>
          <p className="mt-1 text-sm leading-6 text-muted">
            {t.scope.financialsHint}
          </p>
          <select
            id="financials"
            value={profile.financials}
            onChange={(event) => onChange({ financials: event.target.value as Financials })}
            className={`${FIELD} mt-3 h-11`}
          >
            {FINANCIALS.map((band) => (
              <option key={band} value={band}>
                {t.financials[band]}
              </option>
            ))}
          </select>

          <fieldset className="mt-8">
            <legend className="font-semibold">{t.scope.special}</legend>
            <p className="mt-1 text-sm leading-6 text-muted">
              {t.scope.specialHint}
            </p>
            <div className="mt-3 space-y-2">
              {SPECIAL_CASES.map((item) => (
                <label key={item} className={`${CHOICE} flex items-start gap-3 p-3`}>
                  <input
                    type="checkbox"
                    checked={profile.special.includes(item)}
                    onChange={(event) => toggle(item, event.target.checked)}
                    className="mt-1 size-4 shrink-0 cursor-pointer accent-ink"
                  />
                  <span className="text-sm leading-6">{t.special[item]}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </section>

        <section
          aria-labelledby="scope-heading"
          className="self-start rounded-lg border border-line bg-panel p-6 lg:sticky lg:top-8"
        >
          <h2 id="scope-heading" className="mb-3 text-sm font-medium text-muted">
            {t.scope.heading}
          </h2>
          <div aria-live="polite">
            <ScopeSummary profile={profile} />
          </div>
          <p className="mt-4 border-t border-line pt-4 text-sm leading-6 text-muted">
            {t.scope.caveat}
          </p>
        </section>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <Button onClick={onBack}>
          <ArrowLeft aria-hidden className="size-4" />
          {t.back}
        </Button>
        <Button variant="primary" onClick={onContinue}>
          {t.scope.submit}
          <ArrowRight aria-hidden className="size-4" />
        </Button>
      </div>
    </>
  )
}
