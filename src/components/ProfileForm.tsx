import { ArrowRight, Check, Eye } from 'lucide-react'
import type { FormEvent } from 'react'
import { COMPANY_SIZES, SECTORS } from '../data/options'
import type { CompanySize, Profile, Sector } from '../types'
import { Button } from './Button'

interface ProfileFormProps {
  profile: Profile | null
  isDemo: boolean
  onSubmit: (profile: Profile) => void
  onOpenDemo: () => void
}

const HIGHLIGHTS = [
  '20 questions in plain business language, each linked to its NIS2 article and ISO 27001 control.',
  'A readiness score, a risk level and a breakdown across five domains.',
  'A prioritised action plan that you can save as PDF or CSV.',
]

const FIELD =
  'w-full rounded-md border border-line-strong bg-page px-3 text-base text-ink placeholder:text-muted'

export function ProfileForm({ profile, isDemo, onSubmit, onOpenDemo }: ProfileFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    onSubmit({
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
        {!isDemo && (
          <div className="mt-10 flex max-w-xl flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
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
          defaultValue={profile?.sector ?? ''}
          className={`${FIELD} mt-2 h-11`}
        >
          <option value="" disabled>
            Choose a sector
          </option>
          {Object.entries(SECTORS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <fieldset className="mt-5">
          <legend className="text-sm font-medium">Company size</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {Object.entries(COMPANY_SIZES).map(([value, { label, staff }]) => (
              <label
                key={value}
                className="relative cursor-pointer rounded-md border border-line-strong p-3 transition-colors hover:bg-raised has-checked:border-ink has-checked:bg-raised has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"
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

        <p className="mt-4 text-sm leading-6 text-muted">
          NIS2 mainly covers medium and larger organisations in listed sectors. Smaller companies
          can still be covered in specific cases, or be asked for the same controls by customers.
        </p>

        <Button type="submit" variant="primary" className="mt-6 w-full">
          {profile ? 'Continue assessment' : 'Start assessment'}
          <ArrowRight aria-hidden className="size-4" />
        </Button>
      </form>
    </div>
  )
}
