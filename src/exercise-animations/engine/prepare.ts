// Préparation d'une animation : tout ce qui est coûteux est calculé ici une seule fois, dans un fil séparé.
// Pendant la lecture, il ne reste qu'à lire ces tableaux : les mouvements sont ceux du solveur, déjà résolus.
import { Vector3 } from 'three'
import { fullBody, makeFolds, type Body, type FullBody } from './body'
import { frameAt, makeSolver, momentAt, timeline, travelled, type Flat, type Frame, type Moment, type Solver, type Timeline } from './pose'
import { makeProps, type PropSet } from './props'
import type { BoneName, Exercise, Morph, Morphs, Shape } from './types'

/** Poses résolues par seconde ; entre deux, l'affichage interpole. */
export const RATE = 60
export type Camera = { pivot: [number, number, number]; half: number; wide: number; az: number; el: number }
/** Déroulé sans les poses : de quoi savoir où l'on en est dans la boucle. */
export type Beats = Omit<Timeline, 'keys'> & { keys: Omit<Timeline['keys'][number], 'flat' | 'slope'>[] }
export type Prepared = {
  beats: Beats
  cam: Camera
  /** Position et rotation de chaque os puis des deux prises, image par image. */
  track: Float32Array; frames: number
  /** Corrections des plis, et celles à utiliser au départ, au milieu et à la fin de chaque trajet (-1 : aucune). */
  folds: Int16Array[]; path: [number, number, number][]
  /** Éclairage des mains, et la forme de main correspondante. */
  normal: Int8Array; grip: string
}
export type Prepare = (ex: Exercise, pause: () => Promise<void>, dead: () => boolean) => Promise<Prepared | null>

export function makePrepare(light: Body): Prepare {
  let body: FullBody | undefined, folder: ReturnType<typeof makeFolds> | undefined
  return async (ex, pause, dead) => {
    body ??= fullBody(light); folder ??= makeFolds(body)
    const { rig } = body, grip = ex.grip ?? 0, base: Morphs = grip > 0 ? { fist: grip } : grip < 0 ? { flat: -grip } : {}, solve = makeSolver(rig, grip), tl = timeline(ex, solve)
    const props = makeProps(shapesOf(ex), rig), cam = fit(body, ex, tl, solve, props)
    props.dispose()

    const frames = Math.max(2, Math.round(tl.duration * RATE)), size = rig.bones.length * 7 + 6, track = new Float32Array((frames + 1) * size)
    for (let i = 0; i <= frames; i++) {
      if (i % 12 === 11) { await pause(); if (dead()) return null }
      const f = frameAt(tl, solve, i === frames ? last(tl) : momentAt(tl, (tl.duration * i) / frames), ex.load)
      let o = i * size
      for (const b of rig.bones) {
        const { p, q } = f.bones[b], old = o - size + 3
        // même sens de rotation que l'image d'avant, pour interpoler par le plus court chemin
        const s = i && q.x * track[old] + q.y * track[old + 1] + q.z * track[old + 2] + q.w * track[old + 3] < 0 ? -1 : 1
        track.set([p.x, p.y, p.z, s * q.x, s * q.y, s * q.z, s * q.w], o); o += 7
      }
      track.set([f.grips.L.x, f.grips.L.y, f.grips.L.z, f.grips.R.x, f.grips.R.y, f.grips.R.z], o)
    }

    // Corrections utiles : chaque pose, et le milieu des grands trajets.
    const folds: Int16Array[] = [], ids = new Map<string, number>(), names = new Map<Flat, number>()
    const name = (f: Flat) => { if (!names.has(f)) names.set(f, names.size); return names.get(f)! }
    const fold = async (a: Flat, b: Flat, u: number): Promise<number> => {
      const key = [name(a), name(b)].sort((x, y) => x - y).join('-'), known = ids.get(key)
      if (known !== undefined) return known
      folds.push(await folder!.folds(solve(a, b, u, ex.load).bones, { ...base, ...(u ? half(a.shape, b.shape, base) : a.shape) }, pause))
      ids.set(key, folds.length - 1)
      return folds.length - 1
    }
    const path: Prepared['path'] = []
    for (let i = 0; i < tl.keys.length; i++) {
      const a = tl.keys[i].flat, b = (tl.keys[i + 1] ?? tl.keys[i]).flat
      const from = await fold(a, a, 0); if (dead()) return null
      const mid = a !== b && tl.keys.length <= 7 ? await fold(a, b, 0.5) : -1; if (dead()) return null
      path.push([from, mid, await fold(b, b, 0)]); if (dead()) return null
    }
    const beats: Beats = { ...tl, keys: tl.keys.map(({ travel, at, hold, ease, effort, glide }) => ({ travel, at, hold, ease, effort, glide })) }
    return { beats, cam, track, frames, folds, path, normal: folder.handNormals({ ...base, ...ex.start.shape }), grip: JSON.stringify([grip, ex.start.shape]) }
  }
}

/** Toute fin de boucle, sans revenir au début. */
const last = (tl: Timeline): Moment => { const i = tl.keys.length - 1; return { i, u: 0, effort: tl.keys[i].effort, push: 0 } }
const half = (a: Morphs = {}, b: Morphs = {}, base: Morphs): Morphs => Object.fromEntries((Object.keys({ ...a, ...b }) as Morph[]).map((k) => [k, ((a[k] ?? base[k] ?? 0) + (b[k] ?? base[k] ?? 0)) / 2]))

// ---------- Repères au sol des déplacements
export const far = (ex: Exercise) => ex.travel ?? ex.steps.reduce((d, s) => d + (s.travel ?? 0), 0)
const MARKS = 8
const markGap = (travel: number) => travel / Math.max(1, Math.round(travel / 7))
const marks = (travel: number): Shape[] => Array.from({ length: MARKS }, (_, i) => ({ shape: 'box', size: [9, 0.02, 0.16], at: [0, 0.005, (i - MARKS / 2) * markGap(travel)], material: 'dark', background: true }))
export const shapesOf = (ex: Exercise): readonly Shape[] => [...(ex.props ?? []), ...(far(ex) ? marks(far(ex)) : [])]
/** Fait défiler les repères du sol. */
export function moveMarks(props: PropSet, total: number, beats: Beats, m: Moment, time: number): void {
  const L = markGap(total), W = L * MARKS, d = travelled(beats, m, total, time)
  for (const c of props.group.children.slice(-MARKS)) { c.matrix.elements[14] = ((((c.userData.z ??= c.matrix.elements[14]) - d + 100 * L + W / 2) % W) + W) % W - W / 2; c.updateMatrixWorld(true) }
}

// ---------- Cadrage
const skinPoint = (body: FullBody, b: BoneName, s: Vector3, f: Frame) => { const [x, y, z] = body.rig.joints[b]; return new Vector3(s.x - x, s.y - y, s.z - z).applyQuaternion(f.bones[b].q).add(f.bones[b].p) }
function fit(body: FullBody, ex: Exercise, tl: Timeline, solve: Solver, props: PropSet): Camera {
  const v = ex.view ?? {}, az = v.az ?? 38, el = v.el ?? 6, k = Math.PI / 180
  const right = new Vector3(Math.cos(az * k), 0, -Math.sin(az * k)), out = new Vector3(Math.sin(az * k) * Math.cos(el * k), Math.sin(el * k), Math.cos(az * k) * Math.cos(el * k)), up = new Vector3().crossVectors(out, right)
  const lo = new Vector3(Infinity, Infinity, Infinity), hi = lo.clone().negate(), all = new Vector3()
  const see = (p: Vector3) => { all.set(p.dot(right), p.dot(up), p.dot(out)); lo.min(all); hi.max(all) }
  const steps = 14
  let focus = new Vector3()
  for (let i = 0; i < steps; i++) {
    const m = momentAt(tl, (tl.duration * i) / steps), f = { ...frameAt(tl, solve, m, ex.load), key: m.i, u: m.u, loop: i / steps }
    for (const b of body.rig.bones) for (const s of body.rig.skin[b]) see(skinPoint(body, b, s, f))
    for (const q of props.points(f)) see(q)
    if (v.on && i === 0) { const [b, x, y, z] = typeof v.on[0] === 'string' ? v.on : ['', ...v.on]; focus = b ? new Vector3(x as number, y as number, z as number).applyQuaternion(f.bones[b as BoneName].q).add(f.bones[b as BoneName].p) : new Vector3(x as number, y as number, z as number) }
  }
  const mid = lo.clone().lerp(hi, 0.5), center = right.clone().multiplyScalar(mid.x).addScaledVector(up, mid.y).addScaledVector(out, mid.z)
  if (v.on || v.half) return { pivot: (v.on ? focus : center).toArray(), half: v.half ?? 5, wide: (v.half ?? 5) * 0.8, az, el }
  const size = hi.clone().sub(lo), near = 1 + size.z / 2 / 42
  // Debout : le cadre du squat. Sinon le personnage garde à peu près la même taille, recentré.
  const h = Math.max(6.6, (size.y / 2) * near + 0.9), wide = Math.max(5.6, (size.x / 2) * near + 0.6), pivot = center.toArray()
  if (size.y > 14 && h < 10.4 && wide < 8.2) return { pivot, half: 10.1, wide: 7.4, az, el }
  return { pivot, half: h, wide, az, el }
}
