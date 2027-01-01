import type { Reference } from './reference'

type Row = { id: string; exercise_id: string | null; prescription: unknown }
type Detail = { workout_blocks: { workout_exercises: Row[] }[] }

export type Outdated = {
  lineId: string
  exerciseId: string | null
  /** `null` : référence introuvable (supprimée, ou celle d'un autre athlète). */
  from: Reference | null
  /** `null` : l'athlète n'a aucune référence utilisable pour cette ligne. */
  to: Reference | null
  prescription: unknown
}

const obj = (x: unknown): Record<string, unknown> | null =>
  x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, unknown>) : null

/** Lignes en % dont la référence n'est pas la plus récente. `refs` : triées de la plus récente à la plus ancienne. */
export function outdatedRefs(detail: Detail, refs: Reference[]): Outdated[] {
  const out: Outdated[] = []
  for (const row of detail.workout_blocks.flatMap((b) => b.workout_exercises)) {
    const rx = obj(row.prescription)
    const load = obj(rx?.load)
    const intensity = obj(rx?.intensity)
    const key = load?.type === 'percent_reference' ? 'load' : intensity?.unit === 'percent_mas' ? 'intensity' : null
    const part = key === 'load' ? load : intensity
    if (!rx || !key || !part) continue
    const to = refs.find((r) => (key === 'load' ? r.kind === 'one_rm' && r.exercise_id === row.exercise_id : r.kind === 'mas')) ?? null
    const from = refs.find((r) => r.id === part.referenceId) ?? null
    if (from && (!to || from.id === to.id)) continue
    out.push({
      lineId: row.id, exerciseId: row.exercise_id, from, to,
      prescription: to ? { ...rx, [key]: { ...part, referenceId: to.id } } : rx,
    })
  }
  return out
}
