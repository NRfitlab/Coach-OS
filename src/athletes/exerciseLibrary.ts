import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { SheetSchema, type Sheet } from '../domain/exerciseSheet'
import { supabase } from '../lib/supabase'
import { useAuth } from '../auth/context'

const MovementSchema = z.object({ slug: z.string() })

const LibraryRowSchema = SheetSchema.omit({ movement_slug: true }).extend({
  id: z.string(),
  organization_id: z.string().nullable(),
  movements: z.union([MovementSchema, z.array(MovementSchema)]).nullable(),
})

export type LibraryExercise = Sheet & { id: string; organization_id: string | null }

const LIBRARY_COLUMNS =
  'id, organization_id, name, name_fr, description, steps, cues, common_mistakes, body_zones, technique, level, unilateral, equipment, primary_muscles, secondary_muscles, movements(slug)'

const toExercises = (data: unknown): LibraryExercise[] =>
  z.array(LibraryRowSchema).parse(data).map(({ movements, ...r }) => {
    const m = Array.isArray(movements) ? movements[0] : movements
    return { ...r, movement_slug: m?.slug ?? null }
  })

/** Fiches des exercices d'une séance, indexées par identifiant : même source que la bibliothèque. */
export function useExerciseSheets(ids: string[]) {
  const userId = useAuth().session?.user.id
  return useQuery({
    queryKey: ['exercise-library', userId, 'sheets', [...ids].sort().join('|')],
    enabled: !!userId,
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<Record<string, Sheet>> => {
      if (ids.length === 0) return {}
      const { data, error } = await supabase.from('exercises').select(LIBRARY_COLUMNS).in('id', ids)
      if (error) throw error
      return Object.fromEntries(toExercises(data).map((e) => [e.id, e]))
    },
  })
}

// Une seule requête pour toute la bibliothèque ; filtres et recherche dans le navigateur.
export function useExerciseLibrary() {
  const userId = useAuth().session?.user.id
  return useQuery({
    queryKey: ['exercise-library', userId],
    enabled: !!userId,
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<LibraryExercise[]> => {
      const { data, error } = await supabase
        .from('exercises')
        .select(LIBRARY_COLUMNS)
        .order('name')
      if (error) throw error
      return toExercises(data)
    },
  })
}

const ReviewRowSchema = z.object({
  exercise_id: z.string(),
  reviewed_at: z.string(),
  reviewed_by: z.string().nullable(),
})
export type ExerciseReview = z.infer<typeof ReviewRowSchema>

// Fiches validées de l'organisation, indexées par identifiant d'exercice.
export function useExerciseReviews(organizationId: string) {
  const userId = useAuth().session?.user.id
  return useQuery({
    queryKey: ['exercise-reviews', userId, organizationId],
    enabled: !!userId && !!organizationId,
    staleTime: 60_000,
    queryFn: async (): Promise<Record<string, ExerciseReview>> => {
      const { data, error } = await supabase
        .from('exercise_reviews')
        .select('exercise_id, reviewed_at, reviewed_by')
        .eq('organization_id', organizationId)
      if (error) throw error
      const out: Record<string, ExerciseReview> = {}
      for (const r of z.array(ReviewRowSchema).parse(data)) out[r.exercise_id] = r
      return out
    },
  })
}

export function useSetReviewed() {
  const queryClient = useQueryClient()
  const userId = useAuth().session?.user.id
  return useMutation({
    mutationFn: async (v: { organizationId: string; exerciseId: string; reviewed: boolean }) => {
      if (!userId) throw new Error('Session absente')
      if (v.reviewed) {
        const { error } = await supabase
          .from('exercise_reviews')
          .insert({ organization_id: v.organizationId, exercise_id: v.exerciseId, reviewed_by: userId })
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('exercise_reviews')
          .delete()
          .eq('organization_id', v.organizationId)
          .eq('exercise_id', v.exerciseId)
        if (error) throw error
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['exercise-reviews'] })
    },
  })
}