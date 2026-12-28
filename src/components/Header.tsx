import { Eye, Languages, Moon, ShieldCheck, Sun } from 'lucide-react'
import { useTranslation } from '../i18n'
import type { Theme } from '../lib/storage'
import type { Language, View } from '../types'
import { Button } from './Button'

type Step = Exclude<View, 'soa'>

interface HeaderProps {
  view: View
  available: Record<Step, boolean>
  showDemoButton: boolean
  theme: Theme
  onNavigate: (view: Step) => void
  onOpenDemo: () => void
  onToggleTheme: () => void
  onChangeLanguage: (lang: Language) => void
}

const STEPS: Step[] = ['profile', 'scope', 'assessment', 'results']

/** Named in the other language, because that is what its readers look for. */
const LANGUAGE_BUTTON: Record<Language, { lang: Language; label: string }> = {
  en: { lang: 'el', label: 'Ελληνικά' },
  el: { lang: 'en', label: 'English' },
}

export function Header(props: HeaderProps) {
  const { view, available, showDemoButton, theme } = props
  const { onNavigate, onOpenDemo, onToggleTheme, onChangeLanguage } = props
  const { lang, t } = useTranslation()
  const ThemeIcon = theme === 'dark' ? Sun : Moon
  const other = LANGUAGE_BUTTON[lang]

  return (
    <header className="border-b border-line print:hidden">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 px-4 sm:px-6">
        <p className="flex min-h-14 items-center gap-2.5 text-sm font-semibold">
          <ShieldCheck aria-hidden className="size-5 text-strong" />
          <span className="max-xl:hidden">{t.appName}</span>
          <span className="max-[26rem]:sr-only xl:hidden">{t.appShortName}</span>
        </p>

        <nav
          aria-label={t.header.navigation}
          className="order-last -mx-1 w-full lg:order-none lg:mx-auto lg:w-auto"
        >
          <ol className="flex">
            {STEPS.map((step) => {
              // The Statement of Applicability is a page of the report.
              const current = step === view || (step === 'results' && view === 'soa')
              return (
                <li key={step} className="flex-1">
                  <button
                    type="button"
                    disabled={!available[step]}
                    aria-current={current ? 'step' : undefined}
                    onClick={() => onNavigate(step)}
                    className={`min-h-11 w-full border-b-2 px-1 text-sm font-medium transition-colors sm:px-3 lg:min-h-14 lg:px-4 ${
                      current
                        ? 'border-ink text-ink'
                        : 'border-transparent text-muted enabled:hover:text-ink disabled:opacity-50'
                    }`}
                  >
                    {t.header.steps[step]}
                  </button>
                </li>
              )
            })}
          </ol>
        </nav>

        <div className="ml-auto flex items-center lg:ml-0">
          {showDemoButton && (
            <Button variant="quiet" onClick={onOpenDemo} className="px-3">
              <Eye aria-hidden className="size-4" />
              <span className="max-sm:sr-only">{t.header.demo}</span>
            </Button>
          )}
          <Button
            variant="quiet"
            lang={other.lang}
            onClick={() => onChangeLanguage(other.lang)}
            className="px-3"
          >
            <Languages aria-hidden className="size-4" />
            {other.label}
          </Button>
          <Button
            variant="quiet"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? t.header.toLight : t.header.toDark}
            className="px-3"
          >
            <ThemeIcon aria-hidden className="size-4" />
          </Button>
        </div>
      </div>
    </header>
  )
}
