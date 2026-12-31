import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'
import { supabase } from '../lib/supabase'
import { useAuth } from '../auth/context'

const BUCKET = 'exercise-images'
const EXPIRES_S = 3600

// Le bucket est privé (licence RepDB : aucune archive publique). Adresses signées d'une heure.
export function useExerciseImageUrls(paths: string[]) {
  const userId = useAuth().session?.user.id
  return useQuery({
    queryKey: ['exercise-image-urls', userId, paths.join('|')],
    enabled: !!userId && paths.length > 0,
    staleTime: (EXPIRES_S - 600) * 1000,
    queryFn: async (): Promise<string[]> => {
      const { data, error } = await supabase.storage.from(BUCKET).createSignedUrls(paths, EXPIRES_S)
      if (error) throw error
      return data.map((d) => d.signedUrl ?? '').filter((u) => u !== '')
    },
  })
}

const PathsRow = z.object({ id: z.string(), image_paths: z.array(z.string()) })

/** Première illustration de chaque exercice, comme la reçoit le client : `{ [exerciseId]: [adresse signée] }`. */
export function useExercisePreviewImages(ids: string[]) {
  const userId = useAuth().session?.user.id
  return useQuery({
    queryKey: ['exercise-preview-images', userId, [...ids].sort().join('|')],
    enabled: !!userId && ids.length > 0,
    staleTime: (EXPIRES_S - 600) * 1000,
    queryFn: async (): Promise<Record<string, string[]>> => {
      const { data, error } = await supabase.from('exercises').select('id, image_paths').in('id', ids)
      if (error) throw error
      const first = z.array(PathsRow).parse(data).flatMap((e) => (e.image_paths[0] ? [{ id: e.id, path: e.image_paths[0] }] : []))
      if (first.length === 0) return {}
      const { data: signed, error: e2 } = await supabase.storage.from(BUCKET).createSignedUrls(first.map((f) => f.path), EXPIRES_S)
      if (e2) throw e2
      const urls = new Map(signed.map((s) => [s.path, s.signedUrl]))
      return Object.fromEntries(first.flatMap((f) => { const u = urls.get(f.path); return u ? [[f.id, [u]]] : [] }))
    },
  })
}
