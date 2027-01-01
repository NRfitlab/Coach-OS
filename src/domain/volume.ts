import { addDays, mondayOf } from '../lib/week.ts'

/** Un exercice sur une séance (vue exercise_session_metrics). */
export type VolumeRow = {
  exerciseId: string
  label: string
  /** Date locale de la séance (AAAA-MM-JJ). */
  day: string
  volumeSets: number
  primary: string[]
  secondary: string[]
  workingSets: number
  tonnageKg: number | null
  tonnageSets: number
}

/** Repère courant dans la littérature sur l'hypertrophie. Affiché comme repère, jamais comme cible. */
export const SETS_LANDMARK = 10

/** `count` lundis consécutifs, du plus ancien au plus récent, le dernier étant celui de `today`. */
export const lastMondays = (today: string, count: number): string[] =>
  Array.from({ length: count }, (_, i) => addDays(mondayOf(today), (i - count + 1) * 7))

/** Séries par muscle et par semaine : muscle principal 1, secondaire 0,5. Trié par volume total décroissant. */
export function setsByMuscle(rows: VolumeRow[], mondays: string[]): { muscle: string; weeks: number[] }[] {
  const m = new Map<string, number[]>()
  for (const r of rows) {
    const w = mondays.indexOf(mondayOf(r.day))
    if (w < 0 || r.volumeSets === 0) continue
    const primary = new Set(r.primary)
    const add = (muscle: string, k: number) => {
      const weeks = m.get(muscle) ?? mondays.map(() => 0)
      weeks[w] += k * r.volumeSets
      m.set(muscle, weeks)
    }
    primary.forEach((x) => add(x, 1))
    new Set(r.secondary).forEach((x) => { if (!primary.has(x)) add(x, 0.5) })
  }
  const sum = (a: number[]): number => a.reduce((x, y) => x + y, 0)
  return [...m].map(([muscle, weeks]) => ({ muscle, weeks }))
    .sort((a, b) => sum(b.weeks) - sum(a.weeks) || a.muscle.localeCompare(b.muscle))
}

export type TonnageCell = { kg: number; partial: boolean } | null

/** Tonnage par exercice et par semaine. `partial` : au moins une série sans charge saisie. Pas de total entre exercices. */
export function tonnageByExercise(rows: VolumeRow[], mondays: string[]): { exerciseId: string; label: string; weeks: TonnageCell[] }[] {
  const m = new Map<string, { exerciseId: string; label: string; weeks: TonnageCell[] }>()
  const incomplete = new Set<string>()
  for (const r of rows) {
    const w = mondays.indexOf(mondayOf(r.day))
    if (w < 0) continue
    if (r.tonnageSets < r.workingSets) incomplete.add(`${r.exerciseId}:${w}`)
    if (r.tonnageKg === null) continue
    const e = m.get(r.exerciseId) ?? { exerciseId: r.exerciseId, label: r.label, weeks: mondays.map(() => null) }
    e.weeks[w] = { kg: (e.weeks[w]?.kg ?? 0) + r.tonnageKg, partial: false }
    m.set(r.exerciseId, e)
  }
  for (const e of m.values()) e.weeks = e.weeks.map((c, w) => c && { ...c, partial: incomplete.has(`${e.exerciseId}:${w}`) })
  return [...m.values()].sort((a, b) => a.label.localeCompare(b.label, 'fr'))
}
