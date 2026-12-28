import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AssessmentView } from './components/AssessmentView'
import { Button } from './components/Button'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { ProfileForm } from './components/ProfileForm'
import { ScopeView } from './components/ScopeView'
import { SoaView } from './components/SoaView'
import { useAssessment } from './hooks/useAssessment'
import { TranslationContext, TRANSLATIONS } from './i18n'
import { guessDelimiter, type Delimiter } from './lib/csv'
import { isComplete } from './lib/scoring'
import { loadLanguage, loadTheme, saveLanguage, saveTheme } from './lib/storage'
import type { Language } from './types'

// The chart library is the heaviest part of the app, so it loads only with the results.
const Dashboard = lazy(() => import('./components/Dashboard'))

export default function App() {
  const assessment = useAssessment()
  const { state, isDemo, update, recordResult } = assessment
  const { profile, answers, notes, controls, history, view, domainIndex } = state

  const [lang, setLang] = useState(() =>
    loadLanguage(window.location.search, navigator.languages),
  )
  const translation = TRANSLATIONS[lang]
  const { t } = translation
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  function changeLanguage(next: Language) {
    setLang(next)
    saveLanguage(next)
    setDelimiter(guessDelimiter([next, ...navigator.languages]))
    // The sample company has its own texts in each language.
    if (isDemo) assessment.openDemo(next)
  }

  const [theme, setTheme] = useState(loadTheme)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    saveTheme(theme)
  }, [theme])

  // Browsers suggest the page title as the file name when saving a PDF.
  useEffect(() => {
    document.title =
      view === 'results' && profile ? t.pdfTitle(profile.companyName) : t.appName
  }, [view, profile, t])

  useEffect(() => {
    if (view === 'results') recordResult()
  }, [view, answers, recordResult])

  const [delimiter, setDelimiter] = useState<Delimiter>(() =>
    guessDelimiter([lang, ...navigator.languages]),
  )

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
    <TranslationContext value={translation}>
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
          onOpenDemo={() => assessment.openDemo(lang)}
          onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          onChangeLanguage={changeLanguage}
        />

        {isDemo && (
          <div className="border-b border-line bg-raised print:hidden">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2 text-sm sm:px-6">
              <p>{t.demoNotice}</p>
              <Button className="min-h-9 py-1" onClick={assessment.exitDemo}>
                {t.exitDemo}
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
              // Remount when the data comes from elsewhere: the demo, a backup or a reset.
              key={`${isDemo}/${profile?.companyName}`}
              profile={profile}
              isDemo={isDemo}
              onSubmit={(next) => update({ profile: next, view: 'scope' })}
              onOpenDemo={() => assessment.openDemo(lang)}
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
              onAnswer={assessment.setAnswer}
              onNote={assessment.setNote}
              onSelectDomain={(index) => update({ domainIndex: index })}
              onShowResults={() => update({ view: 'results' })}
            />
          )}
          {view === 'results' && profile && (
            <Suspense fallback={<p className="text-muted">{t.loading}</p>}>
              <Dashboard
                report={{ profile, answers, notes, controls }}
                history={history}
                delimiter={delimiter}
                onChangeDelimiter={setDelimiter}
                onEdit={() => update({ view: 'assessment', domainIndex: 0 })}
                onOpenSoa={() => update({ view: 'soa' })}
              />
            </Suspense>
          )}
          {view === 'soa' && profile && (
            <SoaView
              report={{ profile, answers, notes, controls }}
              delimiter={delimiter}
              onChange={assessment.setControl}
              onBack={() => update({ view: 'results' })}
            />
          )}
        </main>

        <Footer
          own={isDemo ? null : state}
          onRestore={assessment.restore}
          onClear={assessment.clear}
        />
      </div>
    </TranslationContext>
  )
}
