import { ArrowRight, Check, Eye } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { DISCLAIMER } from '../data/options'
import { QUESTIONS } from '../data/questions'
import { COMPANY_SIZES, SECTOR_GROUPS, SECTORS } from '../data/sectors'
import type { CompanySize, Profile, Sector } from '../types'
import { Button } from './Button'
import { CHOICE, FIELD } from './fields'

interface ProfileFormProps {
  profile: Profile | null
  isDemo: boolean
  onSubmit: (profile: Profile) => void
  onOpenDemo: () => void
}

const HIGHLIGHTS = [
  'A quick check of whether NIS2 is likely to apply to you, and on what legal basis.',
  `${QUESTIONS.length} questions in plain business language, each linked to its NIS2 article or ISO 27001 requirement.`,
  'A readiness score, a prioritised action plan and a draft Statement of Applicability.',
]

export function ProfileForm({ profile, isDemo, onSubmit, onOpenDemo }: ProfileFormProps) {
  const [sector, setSector] = useState<Sector | ''>(profile?.sector ?? '')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    onSubmit({
      financials: 'unknown',
      special: [],
      ...profile,
      companyName: String(data.get('companyName')).trim(),
      sector: data.get('sector') as Sector,
      size: data.get('size') as CompanySize,
    })
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_28rem] lg:gap-16">
      <section className="lg:pt-6">
        <h1 className="max-w-xl text-4xl leading-tight font-semibold tracking-tight sm:text-5xl sm:leading-[1.1]">
          How ready is your company for NIS2 and ISO 27001?
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-8 text-muted">
          A self-assessment for small and mid-size companies. See where you stand, what is missing
          and what to fix first.
        </p>
        <ul className="mt-8 max-w-xl space-y-3">
          {HIGHLIGHTS.map((text) => (
            <li key={text} className="flex gap-3 leading-7">
              <Check aria-hidden className="mt-1.5 size-4 shrink-0 text-strong" strokeWidth={2.5} />
              {text}
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-xl text-sm leading-6 text-muted">{DISCLAIMER}</p>
        {!isDemo && (
          <div className="mt-6 flex max-w-xl flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <p className="text-sm leading-6 text-muted">
              Just looking around? Open a finished report for a sample company.
            </p>
            <Button onClick={onOpenDemo}>
              <Eye aria-hidden className="size-4" />
              Load demo company
            </Button>
          </div>
        )}
      </section>

      <form onSubmit={handleSubmit} className="self-start rounded-lg border border-line bg-panel p-6 sm:p-8">
        <h2 className="text-xl font-semibold">Company profile</h2>

        <label htmlFor="companyName" className="mt-6 block text-sm font-medium">
          Company name
        </label>
        <input
          id="companyName"
          name="companyName"
          required
          pattern=".*\S.*"
          title="Enter a company name"
          maxLength={80}
          autoComplete="organization"
          defaultValue={profile?.companyName}
          className={`${FIELD} mt-2 h-11`}
        />

        <label htmlFor="sector" className="mt-5 block text-sm font-medium">
          Industry sector
        </label>
        <select
          id="sector"
          name="sector"
          required
          value={sector}
          onChange={(event) => setSector(event.target.value as Sector)}
          aria-describedby="sector-covers"
          className={`${FIELD} mt-2 h-11`}
        >
          <option value="" disabled>
            Choose a sector
          </option>
          {SECTOR_GROUPS.map((group) => (
            <optgroup key={group.label} label={group.label}>
              {Object.entries(SECTORS)
                .filter(([, { annex }]) => annex === group.annex)
                .map(([value, { label }]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        <p id="sector-covers" className="mt-2 text-sm leading-6 text-muted">
          {sector ? SECTORS[sector].covers : 'Pick the one that fits your main activity.'}
        </p>

        <fieldset className="mt-5">
          <legend className="text-sm font-medium">Company size</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {Object.entries(COMPANY_SIZES).map(([value, { label, staff }]) => (
              <label
                key={value}
                className={`${CHOICE} p-3`}
              >
                <input
                  type="radio"
                  name="size"
                  value={value}
                  required
                  defaultChecked={profile?.size === value}
                  className="absolute inset-0 cursor-pointer opacity-0"
                />
                <span className="block text-sm font-medium">{label}</span>
                <span className="mt-0.5 block text-xs leading-5 text-muted">{staff}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <Button type="submit" variant="primary" className="mt-6 w-full">
          Continue to NIS2 scope
          <ArrowRight aria-hidden className="size-4" />
        </Button>
      </form>
    </div>
  )
}
