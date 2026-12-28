import {
  ArrowDown,
  ArrowUp,
  CircleAlert,
  CircleCheck,
  CircleDashed,
  CircleSlash,
  Equal,
  LoaderCircle,
  OctagonAlert,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react'
import { greekArticles } from '../data/enisa'
import { useTranslation } from '../i18n'
import { formatArticle, formatIso, greekLawArticle } from '../lib/references'
import type { Answer, Priority, Question, RiskLevel } from '../types'

// Every status pairs an icon with a word, so colour is never the only signal.

export const LEVEL_STYLE: Record<RiskLevel, { icon: LucideIcon; color: string }> = {
  critical: { icon: OctagonAlert, color: 'var(--critical)' },
  high: { icon: TriangleAlert, color: 'var(--high)' },
  moderate: { icon: CircleAlert, color: 'var(--moderate)' },
  strong: { icon: CircleCheck, color: 'var(--strong)' },
}

export const ANSWER_STYLE: Record<Answer, { icon: LucideIcon; color: string }> = {
  'not-started': { icon: CircleDashed, color: 'var(--critical)' },
  'in-progress': { icon: LoaderCircle, color: 'var(--moderate)' },
  implemented: { icon: CircleCheck, color: 'var(--strong)' },
  'not-applicable': { icon: CircleSlash, color: 'var(--muted)' },
}

const PRIORITY_STYLE: Record<Priority, { icon: LucideIcon; color: string }> = {
  high: { icon: ArrowUp, color: 'var(--critical)' },
  medium: { icon: Equal, color: 'var(--moderate)' },
  low: { icon: ArrowDown, color: 'var(--muted)' },
}

export function PriorityTag({ priority }: { priority: Priority }) {
  const { t } = useTranslation()
  const { icon: Icon, color } = PRIORITY_STYLE[priority]
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-sm font-medium whitespace-nowrap"
      style={{
        borderColor: `color-mix(in srgb, ${color} 55%, transparent)`,
        backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)`,
      }}
    >
      <Icon aria-hidden className="size-3.5" style={{ color }} strokeWidth={2.5} />
      {t.priorities[priority]}
    </span>
  )
}

export function AnswerStatus({ answer }: { answer: Answer }) {
  const { t } = useTranslation()
  const { icon: Icon, color } = ANSWER_STYLE[answer]
  return (
    <span className="inline-flex items-center gap-1.5 text-sm whitespace-nowrap">
      <Icon aria-hidden className="size-4 shrink-0" style={{ color }} />
      {t.answers[answer]}
    </span>
  )
}

export function ControlRefs({ question }: { question: Question }) {
  const { lang, t } = useTranslation()
  const { nis2, iso } = question
  return (
    <p className="flex flex-wrap gap-x-5 text-xs leading-5 text-muted">
      <RefGroup label="NIS2" refs={nis2.map((ref) => formatArticle(ref, lang))} />
      {t.greek && (
        <>
          <RefGroup label={t.greek.law} refs={nis2.map(greekLawArticle)} />
          <RefGroup label={t.greek.decision} refs={greekArticles(question).map((article) => `Άρθρο ${article}`)} />
        </>
      )}
      <RefGroup label="ISO 27001" refs={iso.map((ref) => formatIso(ref, lang))} />
    </p>
  )
}

function RefGroup({ label, refs }: { label: string; refs: string[] }) {
  if (refs.length === 0) return null
  return (
    <span>
      <span className="mr-1.5 font-medium">{label}</span>
      {refs.map((ref, index) => (
        // The Latin letters of the monospaced font have no Greek counterparts.
        <span key={ref} className="font-mono [:lang(el)_&]:font-sans">
          <span className="whitespace-nowrap">{ref}</span>
          {index < refs.length - 1 && ', '}
        </span>
      ))}
    </span>
  )
}
