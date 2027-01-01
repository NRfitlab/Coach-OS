import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { useAuth } from '../auth/context'
import type { Athlete } from '../domain/athlete'
import { supabase } from '../lib/supabase'
import { addDays, parseISO, toISO } from '../lib/week'
import { buildReport, type MovementRow, type NextBlock, type ReportModel, type SessionRow } from './model'

const MovementSchema = z.object({
  exercise_id: z.string(),
  exercise_name: z.string().nullable(),
  exercise_name_fr: z.string().nullable(),
  movement: z.string().nullable(),
  assignment_id: z.string(),
  performed_at: z.string(),
  bodyweight: z.boolean(),
  load_basis: z.enum(['total', 'per_hand']).nullable(),
  max_reps: z.number().nullable(),
  e1rm_kg: z.number().nullable(),
  e1rm_load_kg: z.number().nullable(),
  e1rm_low_reliability: z.boolean().nullable(),
  ref_e1rm_kg: z.number().nullable(),
  ref_load_kg: z.number().nullable(),
  volume_sets: z.number(),
  primary_muscles: z.array(z.string()).nullable(),
  secondary_muscles: z.array(z.string()).nullable(),
  tonnage_kg: z.number().nullable(),
  working_sets: z.number(),
  tonnage_sets: z.number(),
})
const SessionSchema = z.object({
  assignment_id: z.string(),
  performed_at: z.string(),
  quality: z.string().nullable(),
  working_sets: z.number(),
  rated_sets: z.number(),
})

const midnight = (iso: string): string => {
  const d = parseISO(iso)
  d.setHours(0, 0, 0, 0)
  return d.toISOString()
}

const PAGE = 1000
/** Lit toutes les lignes : l'API en renvoie 1000 au plus et tronque sans prévenir. */
async function readAll<T extends z.ZodObject>(view: string, schema: T, order: string[], athleteId: string, from: string, to: string): Promise<z.infer<T>[]> {
  const out: z.infer<T>[] = []
  for (let start = 0; ; start += PAGE) {
    let q = supabase.from(view).select(Object.keys(schema.shape).join(', '))
      .eq('athlete_id', athleteId).gte('performed_at', midnight(from)).lt('performed_at', midnight(addDays(to, 1)))
    for (const c of order) q = q.order(c)
    const { data, error } = await q.range(start, start + PAGE - 1)
    if (error) throw error
    out.push(...z.array(schema).parse(data))
    if (data.length < PAGE) return out
  }
}

const BlockSchema = z.object({ next_block_theme: z.string().nullable(), next_block_period: z.string().nullable() })

async function readNextBlock(athleteId: string): Promise<NextBlock> {
  const { data, error } = await supabase.from('athletes').select('next_block_theme, next_block_period').eq('id', athleteId).single()
  if (error) throw error
  const b = BlockSchema.parse(data)
  return { theme: b.next_block_theme ?? '', period: b.next_block_period ?? '' }
}

export function useSaveNextBlock() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ athleteId, block }: { athleteId: string; block: NextBlock }) => {
      const { data, error } = await supabase.from('athletes')
        .update({ next_block_theme: block.theme.trim() || null, next_block_period: block.period.trim() || null })
        .eq('id', athleteId).select('id')
      if (error) throw error
      if (data.length === 0) throw new Error('modification refusée ou athlète introuvable.')
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['report'] }),
  })
}

export async function fetchReport(athlete: Pick<Athlete, 'id' | 'full_name'>, from: string, to: string): Promise<ReportModel> {
  const [rows, sessions, nextBlock] = await Promise.all([
    readAll('exercise_session_metrics', MovementSchema, ['performed_at', 'assignment_id', 'exercise_id'], athlete.id, from, to),
    readAll('athlete_session_log', SessionSchema, ['performed_at', 'assignment_id'], athlete.id, from, to),
    readNextBlock(athlete.id),
  ])
  return buildReport({
    athlete: athlete.full_name, from, to, nextBlock,
    rows: rows.map((r): MovementRow => ({
      exerciseId: r.exercise_id,
      name: r.exercise_name,
      label: r.exercise_name_fr ?? r.exercise_name ?? 'Exercice supprimé',
      movement: r.movement,
      assignmentId: r.assignment_id,
      performedAt: r.performed_at,
      day: toISO(new Date(r.performed_at)),
      bodyweight: r.bodyweight,
      loadBasis: r.load_basis,
      maxReps: r.max_reps,
      e1rm: r.e1rm_kg !== null && r.e1rm_load_kg !== null ? { kg: r.e1rm_kg, loadKg: r.e1rm_load_kg, low: r.e1rm_low_reliability ?? false } : null,
      reliable: r.ref_e1rm_kg !== null && r.ref_load_kg !== null ? { kg: r.ref_e1rm_kg, loadKg: r.ref_load_kg } : null,
      volumeSets: r.volume_sets,
      primary: r.primary_muscles ?? [],
      secondary: r.secondary_muscles ?? [],
      tonnageKg: r.tonnage_kg,
      workingSets: r.working_sets,
      tonnageSets: r.tonnage_sets,
    })),
    sessions: sessions.map((s): SessionRow => ({
      assignmentId: s.assignment_id,
      day: toISO(new Date(s.performed_at)),
      quality: s.quality,
      workingSets: s.working_sets,
      ratedSets: s.rated_sets,
    })),
  })
}

export function useReport(athlete: Athlete | null | undefined, from: string, to: string, enabled: boolean) {
  const userId = useAuth().session?.user.id
  return useQuery({
    queryKey: ['report', userId, athlete?.id, from, to],
    enabled: enabled && !!userId && !!athlete,
    queryFn: () => fetchReport(athlete!, from, to),
  })
}
