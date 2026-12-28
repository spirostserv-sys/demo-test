import { useTranslation } from '../i18n'

const SIZE = 208
const STROKE = 14
const RADIUS = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

interface ScoreRingProps {
  percent: number | null
  color: string
}

export function ScoreRing({ percent, color }: ScoreRingProps) {
  const { t } = useTranslation()
  return (
    <div role="img" aria-label={t.report.scoreLabel(percent)} className="relative size-52 shrink-0 print:size-40">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="size-full -rotate-90" fill="none">
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          strokeWidth={STROKE}
          style={{ stroke: `color-mix(in srgb, ${color} 20%, var(--panel))` }}
        />
        {percent !== null && percent > 0 && (
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            strokeWidth={STROKE}
            strokeLinecap={percent < 100 ? 'round' : 'butt'}
            strokeDasharray={`${(percent / 100) * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
            style={{ stroke: color }}
          />
        )}
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <span className="text-5xl font-semibold tracking-tight print:text-4xl">
          {percent === null ? t.report.none : `${percent}%`}
        </span>
        <span className="mt-1 text-sm text-muted">{t.report.scoreCaption}</span>
      </div>
    </div>
  )
}
