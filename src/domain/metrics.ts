/** Métriques d'une série, calculées par la vue performed_set_metrics. */
export type SetMetric = {
  lineId: string
  setIndex: number
  isWorking: boolean
  loadKg: number | null
  reps: number | null
  bodyweight: boolean
  e1rmKg: number | null
  lowReliability: boolean
  tonnageKg: number | null
}

export type ExerciseSummary = {
  key: string
  exerciseId: string | null
  label: string
  workingSets: number
  reps: number
  bodyweight: boolean
  /** Meilleur e1RM des séries de travail, avec la série dont il provient. */
  best: { kg: number; loadKg: number; reps: number; lowReliability: boolean } | null
  /** Somme sur les séries chiffrables ; `null` si aucune ne l'est. */
  tonnageKg: number | null
  tonnageSets: number
}

type Line = { id: string; exerciseId: string | null; name: string | null; nameFr: string | null }

/** Bilan par exercice, dans l'ordre de la séance. Un exercice présent sur plusieurs lignes n'apparaît qu'une fois. */
export function summarizeByExercise(lines: Line[], metrics: SetMetric[]): ExerciseSummary[] {
  const out = new Map<string, ExerciseSummary>()
  for (const l of lines) {
    const key = l.exerciseId ?? l.id
    for (const m of metrics) {
      if (m.lineId !== l.id || !m.isWorking) continue
      let s = out.get(key)
      if (!s) {
        s = {
          key, exerciseId: l.exerciseId, label: l.nameFr ?? l.name ?? 'Ligne sans exercice', workingSets: 0, reps: 0,
          bodyweight: true, best: null, tonnageKg: null, tonnageSets: 0,
        }
        out.set(key, s)
      }
      s.workingSets += 1
      s.reps += m.reps ?? 0
      s.bodyweight &&= m.bodyweight
      if (m.e1rmKg !== null && m.loadKg !== null && m.reps !== null && m.e1rmKg > (s.best?.kg ?? 0)) {
        s.best = { kg: m.e1rmKg, loadKg: m.loadKg, reps: m.reps, lowReliability: m.lowReliability }
      }
      if (m.tonnageKg !== null) {
        s.tonnageKg = (s.tonnageKg ?? 0) + m.tonnageKg
        s.tonnageSets += 1
      }
    }
  }
  return [...out.values()]
}
