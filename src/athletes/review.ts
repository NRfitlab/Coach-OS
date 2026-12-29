import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'
import { useAuth } from '../auth/context'
import type { DoneSet } from '../domain/review'
import { SnapshotSchema, type Snapshot } from '../domain/snapshot'
import { supabase } from '../lib/supabase'

const SetSchema = z.object({
  snapshot_exercise_id: z.string(),
  set_index: z.number(),
  load_kg: z.number().nullable(),
  reps: z.number().nullable(),
  rpe: z.number().nullable(),
  duration_s: z.number().nullable(),
  distance_m: z.number().nullable(),
  note: z.string().nullable(),
})

const RowSchema = z.object({
  id: z.string(),
  athlete_id: z.string(),
  scheduled_on: z.string().nullable(),
  status: z.string(),
  completed_at: z.string().nullable(),
  session_rpe: z.number().nullable(),
  athlete_comment: z.string().nullable(),
  snapshot: z.unknown(),
  performed_sets: z.array(SetSchema),
})

export type Review = {
  id: string
  athleteId: string
  scheduledOn: string | null
  status: string
  completedAt: string | null
  sessionRpe: number | null
  athleteComment: string | null
  snapshot: Snapshot
  sets: DoneSet[]
}

const SELECT =
  'id, athlete_id, scheduled_on, status, completed_at, session_rpe, athlete_comment, snapshot, ' +
  'performed_sets(snapshot_exercise_id, set_index, load_kg, reps, rpe, duration_s, distance_m, note)'

/** Une assignation et ses séries (lecture seule, droits via RLS). */
export function useAssignmentReview(assignmentId: string | undefined) {
  const userId = useAuth().session?.user.id
  return useQuery({
    queryKey: ['assignment-review', userId, assignmentId],
    enabled: !!userId && !!assignmentId,
    queryFn: async (): Promise<Review | null> => {
      const { data, error } = await supabase
        .from('assignments').select(SELECT).eq('id', assignmentId!).maybeSingle()
      if (error) throw error
      if (!data) return null
      const r = RowSchema.parse(data)
      const snap = SnapshotSchema.safeParse(r.snapshot)
      if (!snap.success) throw new Error('Snapshot illisible ou version non prise en charge.')
      return {
        id: r.id,
        athleteId: r.athlete_id,
        scheduledOn: r.scheduled_on,
        status: r.status,
        completedAt: r.completed_at,
        sessionRpe: r.session_rpe,
        athleteComment: r.athlete_comment,
        snapshot: snap.data,
        sets: r.performed_sets.map((s) => ({
          lineId: s.snapshot_exercise_id,
          setIndex: s.set_index,
          loadKg: s.load_kg,
          reps: s.reps,
          rpe: s.rpe,
          durationS: s.duration_s,
          distanceM: s.distance_m,
          note: s.note,
        })),
      }
    },
  })
}
