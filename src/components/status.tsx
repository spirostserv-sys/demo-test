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
import { ANSWERS, PRIORITIES } from '../data/options'
import type { Answer, Priority, RiskLevel } from '../types'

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
      {PRIORITIES[priority]}
    </span>
  )
}

export function AnswerStatus({ answer }: { answer: Answer }) {
  const { icon: Icon, color } = ANSWER_STYLE[answer]
  return (
    <span className="inline-flex items-center gap-1.5 text-sm whitespace-nowrap">
      <Icon aria-hidden className="size-4 shrink-0" style={{ color }} />
      {ANSWERS[answer].label}
    </span>
  )
}

export function ControlRefs({ nis2, iso }: { nis2: string[]; iso: string[] }) {
  return (
    <p className="flex flex-wrap gap-x-5 text-xs leading-5 text-muted">
      {nis2.length > 0 && <RefGroup label="NIS2" refs={nis2} />}
      <RefGroup label="ISO 27001" refs={iso} />
    </p>
  )
}

function RefGroup({ label, refs }: { label: string; refs: string[] }) {
  return (
    <span>
      <span className="mr-1.5 font-medium">{label}</span>
      {refs.map((ref, index) => (
        <span key={ref} className="font-mono">
          <span className="whitespace-nowrap">{ref}</span>
          {index < refs.length - 1 && ', '}
        </span>
      ))}
    </span>
  )
}
