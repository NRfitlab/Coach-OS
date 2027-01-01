import { z } from 'zod'

/** Contenu d'une fiche, tel que lu dans `exercises` : bibliothèque du coach et page du client partagent ce format. */
export const SheetSchema = z.object({
  name: z.string(),
  name_fr: z.string().nullable(),
  description: z.string().nullable(),
  steps: z.array(z.string()),
  cues: z.array(z.string()),
  common_mistakes: z.array(z.string()),
  body_zones: z.array(z.string()),
  technique: z.string().nullable(),
  level: z.string().nullable(),
  unilateral: z.boolean(),
  equipment: z.array(z.string()),
  primary_muscles: z.array(z.string()),
  secondary_muscles: z.array(z.string()),
  movement_slug: z.string().nullable(),
})
export type Sheet = z.infer<typeof SheetSchema>

/** Fiches d'une séance par identifiant d'exercice. `null` : fiche reçue mais illisible. */
export type Sheets = Record<string, Sheet | null>
/** Où en est la lecture des fiches : une fiche absente et un chargement raté ne se confondent pas. */
export type SheetsState = 'ready' | 'loading' | 'error'
