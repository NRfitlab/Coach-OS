import type { ReportModel } from './model'

/** Images des gestes, par nom anglais d'exercice. Absente : pas d'animation pour cet exercice. */
export type Poses = Map<string, string>

const SIZE = 168
const cache = new Map<string, Promise<string | null>>()

/** Pose de mi-course, entière, centrée sur le fond des vignettes. JPEG : format repris tel quel dans le PDF. */
async function pose(name: string): Promise<string | null> {
  const { findAnimation } = await import('../exercise-animations/catalog')
  const src = findAnimation(name)?.poster
  if (!src) return null
  const img = new Image()
  img.src = src
  await img.decode()
  const cell = img.naturalWidth / 3
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const g = canvas.getContext('2d')
  if (!g) return null
  g.fillStyle = '#25272b' // --color-slate-200 du thème sombre
  g.fillRect(0, 0, SIZE, SIZE)
  const w = (SIZE * cell) / img.naturalHeight
  g.drawImage(img, cell, 0, cell, img.naturalHeight, (SIZE - w) / 2, 0, w, SIZE)
  return canvas.toDataURL('image/jpeg', 0.9)
}

export async function loadPoses(model: ReportModel): Promise<Poses> {
  const out: Poses = new Map()
  await Promise.all(model.movements.map(async ({ name }) => {
    if (!name) return
    if (!cache.has(name)) cache.set(name, pose(name).catch(() => { cache.delete(name); return null }))
    const src = await cache.get(name)
    if (src) out.set(name, src)
  }))
  return out
}
