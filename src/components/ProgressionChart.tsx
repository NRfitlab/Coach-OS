import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { niceTicks } from '../domain/progression'
import { fmt } from '../domain/review'

/** Palier : valeur en vigueur à partir de `at`, jusqu'au palier suivant. */
export type ChartStep = { at: number; value: number }
export type ChartPoint = { id: string; at: number; value: number; hollow: boolean; detail?: string }

const H = 260
const PAD = { top: 16, right: 20, bottom: 28, left: 52 }
const day = (t: number): string => new Date(t).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: '2-digit' })

/** Une mesure, une courbe. Points triés par date ; le tableau de la page donne les mêmes valeurs. */
export function ProgressionChart({ points, steps = [], label, unit }: { points: ChartPoint[]; steps?: ChartStep[]; label: string; unit: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [active, setActive] = useState<string | null>(null)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const [t0, t1] = [points[0].at, points[points.length - 1].at]
  const segments = steps.map((s, i) => ({ value: s.value, from: Math.max(s.at, t0), to: Math.min(steps[i + 1]?.at ?? t1, t1) }))
    .filter((s) => s.to > s.from)
  const values = [...points.map((p) => p.value), ...segments.map((s) => s.value)]
  const ticks = niceTicks(Math.min(...values), Math.max(...values))
  const [lo, hi] = [ticks[0], ticks[ticks.length - 1]]
  const inner = Math.max(width - PAD.left - PAD.right, 1)
  const x = (t: number): number => PAD.left + (t1 === t0 ? inner / 2 : ((t - t0) / (t1 - t0)) * inner)
  const y = (v: number): number => PAD.top + (1 - (v - lo) / (hi - lo)) * (H - PAD.top - PAD.bottom)
  const dateCount = Math.min(5, Math.max(2, Math.floor(inner / 110)))
  const dates = t1 === t0 ? [t0] : Array.from({ length: dateCount }, (_, i) => t0 + ((t1 - t0) * i) / (dateCount - 1))
  const dateLabels = dates.filter((t, i) => i === 0 || day(t) !== day(dates[i - 1]))
  const r = inner / points.length < 14 ? 2 : 4 // points serrés : plus petits, sans contour
  const current = points.find((p) => p.id === active)

  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left
    setActive(points.reduce((a, b) => (Math.abs(x(b.at) - px) < Math.abs(x(a.at) - px) ? b : a)).id)
  }

  return (
    <div ref={box} className="relative">
      <svg width="100%" height={H} role="img" className="block touch-pan-y"
        aria-label={`${label} : ${points.length} séance${points.length > 1 ? 's' : ''}, valeurs dans le tableau ci-dessous.`}
        onPointerMove={pick} onPointerDown={pick} onPointerLeave={() => setActive(null)}>
        {width > 0 && (
          <>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} className="stroke-slate-200" />
                <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" className="fill-slate-500 text-[11px]">{fmt(t)}</text>
              </g>
            ))}
            {dateLabels.map((t, i) => (
              <text key={t} x={x(t)} y={H - 8} className="fill-slate-500 text-[11px]"
                textAnchor={dateLabels.length === 1 ? 'middle' : i === 0 ? 'start' : i === dateLabels.length - 1 ? 'end' : 'middle'}>{day(t)}</text>
            ))}
            {current && <line x1={x(current.at)} x2={x(current.at)} y1={PAD.top} y2={H - PAD.bottom} className="stroke-slate-400" />}
            {segments.length > 0 && (
              <path d={segments.map((s) => `M${x(s.from)},${y(s.value)}H${x(s.to)}`).join('')} fill="none" strokeWidth={2} strokeDasharray="6 4" className="stroke-slate-600" />
            )}
            <polyline points={points.map((p) => `${x(p.at)},${y(p.value)}`).join(' ')} fill="none" strokeWidth={2} strokeLinejoin="round" className="stroke-accent-ink" />
            {points.map((p) => (
              <circle key={p.id} cx={x(p.at)} cy={y(p.value)} r={p.id === active ? 6 : r} strokeWidth={r === 2 && !p.hollow ? 0 : 2}
                className={p.hollow ? 'fill-white stroke-accent-ink' : 'fill-accent-ink stroke-white'} />
            ))}
          </>
        )}
      </svg>
      {current && (
        <div className="pointer-events-none absolute z-10 rounded border bg-white px-2 py-1 text-xs shadow"
          style={{
            left: x(current.at) + (x(current.at) < width / 2 ? 12 : -12),
            top: y(current.value) > H / 2 ? PAD.top : H - PAD.bottom,
            transform: `translate(${x(current.at) < width / 2 ? '0' : '-100%'}, ${y(current.value) > H / 2 ? '0' : '-100%'})`,
          }}>
          <p className="whitespace-nowrap font-semibold">{fmt(current.value)} {unit}</p>
          {current.detail && <p className="whitespace-nowrap text-slate-600">{current.detail}</p>}
          <p className="whitespace-nowrap text-slate-500">{day(current.at)}</p>
        </div>
      )}
    </div>
  )
}
