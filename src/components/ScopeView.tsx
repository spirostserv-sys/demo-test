import { ArrowLeft, ArrowRight } from 'lucide-react'
import { FINANCIALS, SPECIAL_CASES } from '../data/sectors'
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
  function toggle(item: SpecialCase, checked: boolean) {
    const others = profile.special.filter((other) => other !== item)
    onChange({ special: checked ? [...others, item] : others })
  }

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        Does NIS2 apply to {profile.companyName}?
      </h1>
      <p className="mt-2 max-w-2xl leading-7 text-muted">
        NIS2 looks at three things: what you do, how big you are, and whether a special rule applies
        to you. Answer what you know. The result updates as you go.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_26rem] lg:gap-12">
        <section aria-label="Details that can change the result">
          <label htmlFor="financials" className="block font-semibold">
            Turnover and balance sheet
          </label>
          <p className="mt-1 text-sm leading-6 text-muted">
            Optional. A company with few people can still count as medium or large. Include partner
            and linked companies in your group.
          </p>
          <select
            id="financials"
            value={profile.financials}
            onChange={(event) => onChange({ financials: event.target.value as Financials })}
            className={`${FIELD} mt-3 h-11`}
          >
            {Object.entries(FINANCIALS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          <fieldset className="mt-8">
            <legend className="font-semibold">Does any of these describe you?</legend>
            <p className="mt-1 text-sm leading-6 text-muted">
              For these, NIS2 can apply whatever the size of the company. Leave them empty if none
              fits.
            </p>
            <div className="mt-3 space-y-2">
              {(Object.keys(SPECIAL_CASES) as SpecialCase[]).map((item) => (
                <label key={item} className={`${CHOICE} flex items-start gap-3 p-3`}>
                  <input
                    type="checkbox"
                    checked={profile.special.includes(item)}
                    onChange={(event) => toggle(item, event.target.checked)}
                    className="mt-1 size-4 shrink-0 cursor-pointer accent-ink"
                  />
                  <span className="text-sm leading-6">{SPECIAL_CASES[item]}</span>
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
            NIS2 applicability
          </h2>
          <div aria-live="polite">
            <ScopeSummary profile={profile} />
          </div>
          <p className="mt-4 border-t border-line pt-4 text-sm leading-6 text-muted">
            This is an indication, not a legal classification. Each country applies NIS2 through its
            own law, such as Law 5160/2024 in Greece, and may cover more organisations.
          </p>
        </section>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <Button onClick={onBack}>
          <ArrowLeft aria-hidden className="size-4" />
          Back
        </Button>
        <Button variant="primary" onClick={onContinue}>
          Continue to assessment
          <ArrowRight aria-hidden className="size-4" />
        </Button>
      </div>
    </>
  )
}
