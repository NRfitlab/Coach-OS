import type { CatalogEntry } from './catalog'

export { default as ExerciseAnimation, type ExerciseAnimationProps } from './ExerciseAnimation'
export { slugOf } from './slug'
export type { Colors as AnimationColors, Layer as AnimationLayer } from './engine/stage'

/** Pour savoir, avant d'afficher un bouton ou un onglet, si un exercice a son animation. */
export const hasExerciseAnimation = async (nameOrSlug: string): Promise<boolean> =>
  (await import('./catalog')).findAnimation(nameOrSlug) !== undefined

/** Toutes les animations disponibles, triées par identifiant. */
export const listExerciseAnimations = async (): Promise<CatalogEntry[]> =>
  [...(await import('./catalog')).CATALOG.values()].sort((a, b) => a.slug.localeCompare(b.slug))
