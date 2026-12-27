import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AssessmentView } from './components/AssessmentView'
import { Button } from './components/Button'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { ProfileForm } from './components/ProfileForm'
import { ScopeView } from './components/ScopeView'
import { useAssessment } from './hooks/useAssessment'
import { isComplete } from './lib/scoring'
import { loadTheme, saveTheme } from './lib/storage'

// The chart library is the heaviest part of the app, so it loads only with the results.
const Dashboard = lazy(() => import('./components/Dashboard'))

const APP_TITLE = 'NIS2 & ISO 27001 Readiness Checker'

export default function App() {
  const { state, isDemo, hasSavedData, update, setAnswer, setNote, openDemo, exitDemo, clear } =
    useAssessment()
  const { profile, answers, notes, view, domainIndex } = state

  const [theme, setTheme] = useState(loadTheme)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    saveTheme(theme)
  }, [theme])

  // Browsers suggest the page title as the file name when saving a PDF.
  useEffect(() => {
    document.title =
      view === 'results' && profile ? `${profile.companyName} - NIS2 Readiness Report` : APP_TITLE
  }, [view, profile])

  // Changing screens starts at the top and moves focus, as a page load would.
  const mainRef = useRef<HTMLElement>(null)
  const screen = `${isDemo}/${view}/${domainIndex}`
  const previousScreen = useRef(screen)
  useEffect(() => {
    if (previousScreen.current === screen) return
    previousScreen.current = screen
    window.scrollTo(0, 0)
    mainRef.current?.focus({ preventScroll: true })
  }, [screen])

  return (
    <div className="flex min-h-dvh flex-col">
      <Header
        view={view}
        available={{
          profile: true,
          scope: profile !== null,
          assessment: profile !== null,
          results: profile !== null && isComplete(answers, notes),
        }}
        showDemoButton={!isDemo && view !== 'profile'}
        theme={theme}
        onNavigate={(next) => update({ view: next })}
        onOpenDemo={openDemo}
        onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      />

      {isDemo && (
        <div className="border-b border-line bg-raised print:hidden">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2 text-sm sm:px-6">
            <p>Sample data for a fictional company. Changes here are not saved.</p>
            <Button className="min-h-9 py-1" onClick={exitDemo}>
              Exit demo
            </Button>
          </div>
        </div>
      )}

      <main
        ref={mainRef}
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12 print:max-w-none print:p-px"
      >
        {view === 'profile' && (
          <ProfileForm
            // Remount when switching between the demo and the visitor's own data.
            key={`${isDemo}/${profile === null}`}
            profile={profile}
            isDemo={isDemo}
            onSubmit={(next) => update({ profile: next, view: 'scope' })}
            onOpenDemo={openDemo}
          />
        )}
        {view === 'scope' && profile && (
          <ScopeView
            profile={profile}
            onChange={(patch) => update({ profile: { ...profile, ...patch } })}
            onBack={() => update({ view: 'profile' })}
            onContinue={() => update({ view: 'assessment' })}
          />
        )}
        {view === 'assessment' && (
          <AssessmentView
            answers={answers}
            notes={notes}
            domainIndex={domainIndex}
            onAnswer={setAnswer}
            onNote={setNote}
            onSelectDomain={(index) => update({ domainIndex: index })}
            onShowResults={() => update({ view: 'results' })}
          />
        )}
        {view === 'results' && profile && (
          <Suspense fallback={<p className="text-muted">Preparing your report…</p>}>
            <Dashboard
              profile={profile}
              answers={answers}
              notes={notes}
              onEdit={() => update({ view: 'assessment', domainIndex: 0 })}
            />
          </Suspense>
        )}
      </main>

      <Footer canClear={hasSavedData && !isDemo} onClear={clear} />
    </div>
  )
}
