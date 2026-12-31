// Tous les exercices animés, réunis dans un seul fichier du build. Déposer un fichier dans `exercises/` suffit à l'ajouter.
import type { Exercise } from './engine/types'
import { slugOf } from './slug'

const files = import.meta.glob<Exercise>('./exercises/*.ts', { eager: true, import: 'default' })
const posters = import.meta.glob<string>('./posters/*.webp', { eager: true, import: 'default', query: '?url&no-inline' })

export type CatalogEntry = { slug: string; exercise: Exercise; poster: string | undefined }

export const CATALOG: ReadonlyMap<string, CatalogEntry> = new Map(
  Object.entries(files).map(([path, exercise]) => {
    const slug = path.slice('./exercises/'.length, -'.ts'.length)
    return [slug, { slug, exercise, poster: posters[`./posters/${slug}.webp`] }]
  }),
)

/** Accepte le nom anglais de la base (`exercises.name`) ou l'identifiant du fichier (`bodyweight-squat`). */
export const findAnimation = (nameOrSlug: string): CatalogEntry | undefined => CATALOG.get(slugOf(nameOrSlug))
