import { absoluteLoadKg, prescriptionSchema, type ReferenceValue } from './prescription'
import type { Snapshot } from './snapshot'

/** Une série réalisée, telle que lue dans performed_sets. */
export type DoneSet = {
  lineId: string
  setIndex: number
  loadKg: number | null
  reps: number | null
  rpe: number | null
  durationS: number | null
  distanceM: number | null
  note: string | null
}

/** Cibles chiffrées d'une ligne, pour calculer l'écart (force et puissance seulement). */
export type Target = {
  reps?: { min: number; max: number }
  loadKg?: number
  loadEstimated?: boolean
  rpe?: number
}

/** Références figées dans le snapshot : la charge prescrite est celle calculée au moment de l'envoi. */
export const snapshotRefs = (s: Snapshot): ReferenceValue[] =>
  s.references.map((r) => ({
    id: r.id,
    value: r.value,
    unit: r.unit ?? '',
    measuredOn: r.measuredOn,
    method: r.method as ReferenceValue['method'],
  }))

export function targetOf(raw: unknown, refs: ReferenceValue[]): Target | null {
  const p = prescriptionSchema.safeParse(raw)
  if (!p.success) return null
  const rx = p.data
  if (rx.mode !== 'force' && rx.mode !== 'puissance') return null
  const t: Target = {}
  t.reps = typeof rx.reps === 'number' ? { min: rx.reps, max: rx.reps } : { min: rx.reps.min, max: rx.reps.max }
  if (rx.load) {
    const abs = absoluteLoadKg(rx.load, refs)
    if (abs) {
      t.loadKg = abs.kg
      t.loadEstimated = abs.estimated
    }
  }
  if (rx.rpe !== undefined) t.rpe = rx.rpe
  return t
}

const round1 = (n: number): number => Math.round(n * 10) / 10

/** Écart des répétitions à la cible (0 si dans la fourchette). */
export function repsDelta(reps: number | null, t: Target | null): number | null {
  if (reps === null || !t?.reps) return null
  if (reps < t.reps.min) return reps - t.reps.min
  if (reps > t.reps.max) return reps - t.reps.max
  return 0
}

export const diff = (actual: number | null, target: number | undefined): number | null =>
  actual === null || target === undefined ? null : round1(actual - target)

const nf = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 })
export const fmt = (n: number): string => nf.format(n)

/** « +2,5 kg », « −1 » ; null si l'écart est nul ou inconnu. */
export function fmtDelta(d: number | null, unit = ''): string | null {
  if (d === null || d === 0) return null
  return `${d > 0 ? '+' : '−'}${nf.format(Math.abs(d))}${unit}`
}

/** Séries réalisées regroupées par ligne du snapshot, triées par numéro de série. */
export function setsByLine(sets: DoneSet[]): Map<string, DoneSet[]> {
  const m = new Map<string, DoneSet[]>()
  for (const s of sets) {
    const arr = m.get(s.lineId) ?? []
    arr.push(s)
    m.set(s.lineId, arr)
  }
  for (const arr of m.values()) arr.sort((a, b) => a.setIndex - b.setIndex)
  return m
}
