/** Bilan d'un exercice sur une séance (vue exercise_session_metrics). */
export type SessionMetric = {
  assignmentId: string
  performedAt: string
  workingSets: number
  totalReps: number
  maxReps: number | null
  maxLoadKg: number | null
  bodyweight: boolean
  loadBasis: 'total' | 'per_hand' | null
  e1rm: { kg: number; loadKg: number; reps: number; lowReliability: boolean } | null
  /** Meilleur e1RM des séries de 10 répétitions ou moins, seul utilisable comme référence. */
  refE1rm: { kg: number; loadKg: number; reps: number } | null
  exerciseLabel: string | null
  /** Base de saisie par défaut de l'exercice, celle de ses 1RM de référence. */
  exerciseBasis: 'total' | 'per_hand' | null
  tonnageKg: number | null
  tonnageSets: number
}

export type MetricKey = 'e1rm' | 'load' | 'reps' | 'tonnage'
export const METRICS: { key: MetricKey; label: string; unit: string; of: (s: SessionMetric) => number | null }[] = [
  { key: 'e1rm', label: 'e1RM (estimé)', unit: 'kg', of: (s) => s.e1rm?.kg ?? null },
  { key: 'load', label: 'Charge maximale saisie', unit: 'kg', of: (s) => s.maxLoadKg },
  { key: 'reps', label: 'Répétitions max sur une série', unit: 'rép.', of: (s) => s.maxReps },
  { key: 'tonnage', label: 'Tonnage', unit: 'kg', of: (s) => s.tonnageKg },
]

/** Mesures réellement disponibles ; la première sert d'affichage par défaut. */
export function availableMetrics(sessions: SessionMetric[]) {
  const found = METRICS.filter((m) => sessions.some((s) => m.of(s) !== null))
  // Poids du corps : la charge saisie est un lest ou une assistance, les répétitions sont plus parlantes.
  return sessions.some((s) => s.bodyweight) ? found.sort((a, b) => Number(b.key === 'reps') - Number(a.key === 'reps')) : found
}

export const PERIODS = [
  { key: 'all', label: 'Tout', days: null },
  { key: '12m', label: '12 derniers mois', days: 365 },
  { key: '3m', label: '3 derniers mois', days: 91 },
] as const
export type PeriodKey = (typeof PERIODS)[number]['key']

export function inPeriod(sessions: SessionMetric[], key: PeriodKey, now: number = Date.now()): SessionMetric[] {
  const days = PERIODS.find((p) => p.key === key)?.days ?? null
  return days === null ? sessions : sessions.filter((s) => Date.parse(s.performedAt) >= now - days * 86_400_000)
}

/** Charges saisies tantôt au total, tantôt par haltère : les valeurs en kg ne sont alors pas comparables. */
export const mixedBasis = (sessions: SessionMetric[]): boolean =>
  new Set(sessions.filter((s) => s.maxLoadKg !== null).map((s) => s.loadBasis)).size > 1

/** Graduations rondes qui encadrent les valeurs. L'axe ne part pas de zéro. */
export function niceTicks(min: number, max: number, count = 4): number[] {
  const span = max - min || Math.max(Math.abs(max) * 0.1, 1)
  const raw = span / count
  const pow = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((k) => k * pow).find((s) => s >= raw) ?? raw
  const first = Math.floor(min / step)
  const last = Math.max(Math.ceil(max / step), first + 1)
  return Array.from({ length: last - first + 1 }, (_, i) => Number(((first + i) * step).toFixed(6)))
}
