import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'
import { useAuth } from '../auth/context'
import type { SessionMetric } from '../domain/progression'
import type { VolumeRow } from '../domain/volume'
import { supabase } from '../lib/supabase'
import { parseISO, toISO } from '../lib/week'

const SummarySchema = z.object({
  exercise_id: z.string(),
  name: z.string().nullable(),
  name_fr: z.string().nullable(),
  sessions: z.number(),
  last_performed_at: z.string(),
})
export type ExerciseSummaryRow = { exerciseId: string; label: string; sessions: number; lastPerformedAt: string }

/** Exercices travaillés par l'athlète, du plus récent au plus ancien. */
export function useExerciseSummaries(athleteId: string | undefined, enabled = true) {
  const userId = useAuth().session?.user.id
  return useQuery({
    queryKey: ['exercise-summaries', userId, athleteId],
    enabled: enabled && !!userId && !!athleteId,
    queryFn: async (): Promise<ExerciseSummaryRow[]> => {
      const { data, error } = await supabase
        .from('athlete_exercise_summary').select('exercise_id, name, name_fr, sessions, last_performed_at')
        .eq('athlete_id', athleteId!).order('last_performed_at', { ascending: false })
      if (error) throw error
      return z.array(SummarySchema).parse(data).map((r) => ({
        exerciseId: r.exercise_id,
        label: r.name_fr ?? r.name ?? 'Exercice supprimé',
        sessions: r.sessions,
        lastPerformedAt: r.last_performed_at,
      }))
    },
  })
}

/** Nombre de séances affichées au plus ; l'écran le signale quand il est atteint. */
export const MAX_SESSIONS = 300

const SessionSchema = z.object({
  assignment_id: z.string(),
  performed_at: z.string(),
  working_sets: z.number(),
  total_reps: z.number(),
  max_reps: z.number().nullable(),
  max_load_kg: z.number().nullable(),
  bodyweight: z.boolean(),
  load_basis: z.enum(['total', 'per_hand']).nullable(),
  e1rm_kg: z.number().nullable(),
  e1rm_load_kg: z.number().nullable(),
  e1rm_reps: z.number().nullable(),
  e1rm_low_reliability: z.boolean().nullable(),
  tonnage_kg: z.number().nullable(),
  tonnage_sets: z.number(),
  ref_e1rm_kg: z.number().nullable(),
  ref_load_kg: z.number().nullable(),
  ref_reps: z.number().nullable(),
  exercise_name: z.string().nullable(),
  exercise_name_fr: z.string().nullable(),
  exercise_load_basis: z.enum(['total', 'per_hand']).nullable(),
})

/** Séances d'un exercice, de la plus récente à la plus ancienne. */
export function useExerciseSessions(athleteId: string | undefined, exerciseId: string | null) {
  const userId = useAuth().session?.user.id
  return useQuery({
    queryKey: ['exercise-sessions', userId, athleteId, exerciseId],
    enabled: !!userId && !!athleteId && !!exerciseId,
    queryFn: async (): Promise<SessionMetric[]> => {
      const { data, error } = await supabase
        .from('exercise_session_metrics').select(Object.keys(SessionSchema.shape).join(', '))
        .eq('athlete_id', athleteId!).eq('exercise_id', exerciseId!)
        .order('performed_at', { ascending: false }).limit(MAX_SESSIONS)
      if (error) throw error
      return z.array(SessionSchema).parse(data).map((r) => ({
        assignmentId: r.assignment_id,
        performedAt: r.performed_at,
        workingSets: r.working_sets,
        totalReps: r.total_reps,
        maxReps: r.max_reps,
        maxLoadKg: r.max_load_kg,
        bodyweight: r.bodyweight,
        loadBasis: r.load_basis,
        e1rm: r.e1rm_kg !== null && r.e1rm_load_kg !== null && r.e1rm_reps !== null
          ? { kg: r.e1rm_kg, loadKg: r.e1rm_load_kg, reps: r.e1rm_reps, lowReliability: r.e1rm_low_reliability ?? false }
          : null,
        refE1rm: r.ref_e1rm_kg !== null && r.ref_load_kg !== null && r.ref_reps !== null
          ? { kg: r.ref_e1rm_kg, loadKg: r.ref_load_kg, reps: r.ref_reps }
          : null,
        exerciseLabel: r.exercise_name_fr ?? r.exercise_name,
        exerciseBasis: r.exercise_load_basis,
        tonnageKg: r.tonnage_kg,
        tonnageSets: r.tonnage_sets,
      }))
    },
  })
}

/** L'API renvoie au plus 1000 lignes : au-delà, mieux vaut une erreur qu'un volume sous-estimé sans le dire. */
const API_ROWS = 1000

const VolumeSchema = z.object({
  exercise_id: z.string(),
  exercise_name: z.string().nullable(),
  exercise_name_fr: z.string().nullable(),
  performed_at: z.string(),
  volume_sets: z.number(),
  primary_muscles: z.array(z.string()).nullable(),
  secondary_muscles: z.array(z.string()).nullable(),
  working_sets: z.number(),
  tonnage_kg: z.number().nullable(),
  tonnage_sets: z.number(),
})

/** Toutes les séances de l'athlète depuis un lundi (AAAA-MM-JJ, heure locale). */
export function useVolume(athleteId: string | undefined, from: string) {
  const userId = useAuth().session?.user.id
  return useQuery({
    queryKey: ['volume', userId, athleteId, from],
    enabled: !!userId && !!athleteId,
    queryFn: async (): Promise<VolumeRow[]> => {
      const start = parseISO(from)
      start.setHours(0, 0, 0, 0)
      const { data, error } = await supabase
        .from('exercise_session_metrics').select(Object.keys(VolumeSchema.shape).join(', '))
        .eq('athlete_id', athleteId!).gte('performed_at', start.toISOString())
        .order('performed_at', { ascending: false }).limit(API_ROWS)
      if (error) throw error
      if (data.length >= API_ROWS) throw new Error('trop de séances sur cette période, choisissez-en une plus courte.')
      return z.array(VolumeSchema).parse(data).map((r) => ({
        exerciseId: r.exercise_id,
        label: r.exercise_name_fr ?? r.exercise_name ?? 'Exercice supprimé',
        day: toISO(new Date(r.performed_at)),
        volumeSets: r.volume_sets,
        primary: r.primary_muscles ?? [],
        secondary: r.secondary_muscles ?? [],
        workingSets: r.working_sets,
        tonnageKg: r.tonnage_kg,
        tonnageSets: r.tonnage_sets,
      }))
    },
  })
}
