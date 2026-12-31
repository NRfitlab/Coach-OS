// Répartition du travail entre les animations visibles, et adaptation aux appareils lents.

const EDGE = 4096
type Sized = { w: number; h: number }
type Tile<T> = { p: T; x: number; y: number; w: number; h: number }
/** Range les images côte à côte. Une seule planche suffit, sauf très grandes vignettes. */
export function plan<T extends Sized>(list: readonly T[], detail: number): { w: number; h: number; tiles: Tile<T>[] }[] {
  const out: { w: number; h: number; tiles: Tile<T>[] }[] = []
  let sheet = { w: 0, h: 0, tiles: [] as Tile<T>[] }, x = 0, y = 0, row = 0
  const limit = Math.max(1600, ...list.map((p) => p.w))
  for (const p of list) {
    const w = Math.max(1, Math.round(p.w * detail)), h = Math.max(1, Math.round(p.h * detail))
    if (x + w > limit) { x = 0; y += row; row = 0 }
    if (y + h > EDGE && sheet.tiles.length) { out.push(sheet); sheet = { w: 0, h: 0, tiles: [] }; x = y = row = 0 }
    sheet.tiles.push({ p, x, y, w, h })
    x += w; row = Math.max(row, h); sheet.w = Math.max(sheet.w, x); sheet.h = Math.max(sheet.h, y + row)
  }
  if (sheet.tiles.length) out.push(sheet)
  return out
}

/** Finesse minimale, en part de la surface d'origine. */
const FLOOR = 0.4
const WINDOW = 40, SPAN = 1500
/**
 * Mesure si l'appareil suit. Une cadence basse mais régulière (30 images/s en économie d'énergie, ou dans un cadre
 * pas encore touché) est un choix de Safari, sans rapport avec la charge : elle ne déclenche aucune réduction.
 */
export function makeLoad() {
  let budget = Infinity, gaps: number[] = [], works: number[] = [], heavy = 0, calm = 0, patience = 6, seen = 0
  const at = (l: number[], x: number) => [...l].sort((a, b) => a - b)[Math.floor((l.length - 1) * x)]
  return {
    share(pixels: number) {
      const part = pixels ? Math.min(1, budget / pixels) : 1
      return { detail: Math.sqrt(Math.max(FLOOR, part)), turns: Math.max(1, Math.min(4, Math.ceil(FLOOR / part - 0.01))) }
    },
    /** L'arrivée d'une animation fausse la mesure : on la recommence. */
    pause() { gaps = []; works = [] },
    note(gap: number, work: number, pixels: number) {
      if (gap > 1000 || pixels !== seen) { seen = pixels; gaps = []; works = []; return }
      gaps.push(gap); works.push(work)
      if (gaps.length < WINDOW && (gaps.length < 6 || gaps.reduce((a, b) => a + b, 0) < SPAN)) return
      const middle = at(gaps, 0.5), tired = at(works, 0.5) > 12 || middle > 38 || at(gaps, 0.85) > middle * 1.4
      gaps = []; works = []
      if (tired) {
        calm = 0
        if (++heavy < 2) return
        heavy = 0
        if (budget < Infinity && budget > seen * 0.9) patience = Math.min(60, patience * 2)
        budget = Math.max(pixels * 0.08, Math.min(budget, pixels) * 0.7)
      } else {
        heavy = 0
        if (budget < Infinity && ++calm >= patience) { calm = 0; budget = budget > pixels ? Infinity : budget * 1.3 }
      }
    },
  }
}
