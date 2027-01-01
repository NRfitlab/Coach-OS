import type { Reference } from './reference'
import type { SessionMetric } from './progression'

const round1 = (n: number): number => Math.round(n * 10) / 10
/** Date locale de la séance (AAAA-MM-JJ). */
export const sessionDay = (s: { performedAt: string }): string => new Date(s.performedAt).toLocaleDateString('sv-SE')

/** 1RM de l'exercice, de la plus récente à la plus ancienne (à date égale : la dernière saisie). */
export const oneRmHistory = (refs: Reference[], exerciseId: string): Reference[] =>
  refs.filter((r) => r.kind === 'one_rm' && r.exercise_id === exerciseId)
    .sort((a, b) => b.measured_on.localeCompare(a.measured_on) || b.created_at.localeCompare(a.created_at))

export type Proposal = { kg: number; loadKg: number; reps: number; day: string; assignmentId: string }

/**
 * Meilleur e1RM utilisable comme nouvelle référence, ou `null`.
 * Retenu seulement s'il dépasse la référence actuelle, sur une séance du même jour ou postérieure
 * (une vieille performance n'annule pas une mesure plus récente), et dans la base de saisie de l'exercice.
 */
export function proposeReference(sessions: SessionMetric[], current: Reference | undefined): Proposal | null {
  let best: Proposal | null = null
  for (const s of sessions) {
    if (!s.refE1rm || s.loadBasis === null || s.loadBasis !== s.exerciseBasis) continue
    const day = sessionDay(s)
    if (current && day < current.measured_on) continue
    const kg = round1(s.refE1rm.kg)
    if (current && kg <= round1(current.value)) continue
    if (!best || kg > best.kg) best = { kg, loadKg: s.refE1rm.loadKg, reps: s.refE1rm.reps, day, assignmentId: s.assignmentId }
  }
  return best
}
