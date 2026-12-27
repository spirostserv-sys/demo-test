import { Eye, Moon, ShieldCheck, Sun } from 'lucide-react'
import type { Theme } from '../lib/storage'
import type { View } from '../types'
import { Button } from './Button'

interface HeaderProps {
  view: View
  available: Record<View, boolean>
  showDemoButton: boolean
  theme: Theme
  onNavigate: (view: View) => void
  onOpenDemo: () => void
  onToggleTheme: () => void
}

const STEPS: { view: View; label: string }[] = [
  { view: 'profile', label: 'Company' },
  { view: 'assessment', label: 'Assessment' },
  { view: 'results', label: 'Results' },
]

export function Header(props: HeaderProps) {
  const { view, available, showDemoButton, theme, onNavigate, onOpenDemo, onToggleTheme } = props
  const nextTheme = theme === 'dark' ? 'light' : 'dark'
  const ThemeIcon = theme === 'dark' ? Sun : Moon

  return (
    <header className="border-b border-line print:hidden">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 px-4 sm:px-6">
        <p className="flex min-h-14 items-center gap-2.5 text-sm font-semibold">
          <ShieldCheck aria-hidden className="size-5 text-strong" />
          <span>
            <span className="max-sm:sr-only">NIS2 & ISO 27001 </span>Readiness Checker
          </span>
        </p>

        <nav
          aria-label="Steps"
          className="order-last -mx-1 w-full md:order-none md:mx-auto md:w-auto"
        >
          <ol className="flex">
            {STEPS.map((step) => {
              const current = step.view === view
              return (
                <li key={step.view} className="flex-1">
                  <button
                    type="button"
                    disabled={!available[step.view]}
                    aria-current={current ? 'step' : undefined}
                    onClick={() => onNavigate(step.view)}
                    className={`min-h-11 w-full border-b-2 px-3 text-sm font-medium transition-colors md:min-h-14 md:px-4 ${
                      current
                        ? 'border-ink text-ink'
                        : 'border-transparent text-muted enabled:hover:text-ink disabled:opacity-50'
                    }`}
                  >
                    {step.label}
                  </button>
                </li>
              )
            })}
          </ol>
        </nav>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          {showDemoButton && (
            <Button variant="quiet" onClick={onOpenDemo} className="px-3">
              <Eye aria-hidden className="size-4" />
              <span className="max-sm:sr-only">Load demo company</span>
            </Button>
          )}
          <Button
            variant="quiet"
            onClick={onToggleTheme}
            aria-label={`Switch to ${nextTheme} theme`}
            className="px-3"
          >
            <ThemeIcon aria-hidden className="size-4" />
          </Button>
        </div>
      </div>
    </header>
  )
}
