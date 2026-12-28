import { ArrowRight, Check, Eye } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { CONTROLS } from '../data/controls'
import { QUESTIONS } from '../data/questions'
import { ANNEXES, COMPANY_SIZES, SECTORS } from '../data/sectors'
import { useTranslation } from '../i18n'
import { MAX_NAME_LENGTH } from '../lib/storage'
import type { CompanySize, Profile, Sector } from '../types'
import { Button } from './Button'
import { CHOICE, FIELD } from './fields'

interface ProfileFormProps {
  profile: Profile | null
  isDemo: boolean
  onSubmit: (profile: Profile) => void
  onOpenDemo: () => void
}

const SECTOR_IDS = Object.keys(SECTORS) as Sector[]

export function ProfileForm({ profile, isDemo, onSubmit, onOpenDemo }: ProfileFormProps) {
  const { t } = useTranslation()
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
          {t.profile.title}
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-8 text-muted">
          {t.profile.intro}
        </p>
        <ul className="mt-8 max-w-xl space-y-3">
          {t.profile.highlights(QUESTIONS.length, CONTROLS.length).map((text) => (
            <li key={text} className="flex gap-3 leading-7">
              <Check aria-hidden className="mt-1.5 size-4 shrink-0 text-strong" strokeWidth={2.5} />
              {text}
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-xl text-sm leading-6 text-muted">{t.disclaimer}</p>
        {!isDemo && (
          <div className="mt-6 flex max-w-xl flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <p className="text-sm leading-6 text-muted">
              {t.profile.demoHint}
            </p>
            <Button onClick={onOpenDemo}>
              <Eye aria-hidden className="size-4" />
              {t.header.demo}
            </Button>
          </div>
        )}
      </section>

      <form onSubmit={handleSubmit} className="self-start rounded-lg border border-line bg-panel p-6 sm:p-8">
        <h2 className="text-xl font-semibold">{t.profile.form}</h2>

        <label htmlFor="companyName" className="mt-6 block text-sm font-medium">
          {t.profile.companyName}
        </label>
        <input
          id="companyName"
          name="companyName"
          required
          pattern=".*\S.*"
          title={t.profile.companyNameError}
          maxLength={MAX_NAME_LENGTH}
          autoComplete="organization"
          defaultValue={profile?.companyName}
          className={`${FIELD} mt-2 h-11`}
        />

        <label htmlFor="sector" className="mt-5 block text-sm font-medium">
          {t.profile.sector}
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
            {t.profile.chooseSector}
          </option>
          {ANNEXES.map((annex) => (
            <optgroup key={annex} label={t.annexGroups[annex ?? 'none']}>
              {SECTOR_IDS.filter((id) => SECTORS[id].annex === annex).map((id) => (
                <option key={id} value={id}>
                  {t.sectors[id].label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <p id="sector-covers" className="mt-2 text-sm leading-6 text-muted">
          {sector ? t.sectors[sector].covers : t.profile.sectorHint}
        </p>

        <fieldset className="mt-5">
          <legend className="text-sm font-medium">{t.profile.size}</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {COMPANY_SIZES.map((size) => (
              <label key={size} className={`${CHOICE} p-3`}>
                <input
                  type="radio"
                  name="size"
                  value={size}
                  required
                  defaultChecked={profile?.size === size}
                  className="absolute inset-0 cursor-pointer opacity-0"
                />
                <span className="block text-sm font-medium">{t.sizes[size].label}</span>
                <span className="mt-0.5 block text-xs leading-5 text-muted">
                  {t.sizes[size].staff}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <Button type="submit" variant="primary" className="mt-6 w-full">
          {t.profile.submit}
          <ArrowRight aria-hidden className="size-4" />
        </Button>
      </form>
    </div>
  )
}
