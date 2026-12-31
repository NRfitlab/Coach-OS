// Mesures d'une animation : fermeture de la boucle, angles des articulations, signature pour comparer deux gestes.
import { Quaternion, Vector3 as V } from 'three'
import type { FullBody } from '../engine/body'
import { frameAt, makeSolver, momentAt, timeline, type Frame } from '../engine/pose'
import { makeProps } from '../engine/props'
import type { BoneName, Exercise } from '../engine/types'

/** Amplitudes admises, en degrés : [mini, maxi]. Larges, pour ne retenir que l'impossible. Négatif au genou et au coude : articulation pliée à l'envers. */
export const RANGES: Record<string, readonly [number, number]> = {
  genou: [-8, 162], coude: [-12, 158], 'hanche (flexion)': [-50, 150], 'hanche (écart)': [-50, 85],
  cheville: [-50, 85], poignet: [0, 95], 'cou et tête': [0, 100], colonne: [0, 125], 'bras vers l’arrière': [0, 100],
}
export type Angle = { joint: string; value: number; at: number; over: number }
/** Points suivis pour comparer deux gestes. */
const TRACK: BoneName[] = ['pelvis', 'chest', 'head', 'foreL', 'foreR', 'handL', 'handR', 'shinL', 'shinR', 'footL', 'footR', 'toesL', 'toesR']
export const PHASES = 24
export type Signature = { path: Float32Array; swap: Float32Array; props: string; duration: number }

export function makeCatalogueCheck(body: FullBody) {
  const { rig } = body, DEG = 180 / Math.PI, q = new Quaternion(), J = (b: BoneName) => new V(...rig.joints[b])
  const axis = (a: BoneName, b: BoneName) => J(b).sub(J(a)).normalize()
  /** Rotation de `b` vue depuis `a`, autour de l'axe x du corps. */
  const pitch = (f: Frame, a: BoneName, b: BoneName) => { q.copy(f.bones[a].q).invert().multiply(f.bones[b].q); return 2 * Math.atan2(q.x, q.w) * DEG }
  const wrap = (d: number) => (d > 180 ? d - 360 : d < -180 ? d + 360 : d)
  const total = (f: Frame, a: BoneName, b: BoneName) => f.bones[a].q.angleTo(f.bones[b].q) * DEG
  const angles = (f: Frame): Record<string, number> => {
    const out: Record<string, number> = { 'cou et tête': total(f, 'chest', 'head'), colonne: total(f, 'pelvis', 'chest') }
    for (const s of ['L', 'R'] as const) {
      const side = s === 'L' ? 'gauche' : 'droit', b = (n: string) => `${n}${s}` as BoneName
      out[`genou ${side}`] = wrap(pitch(f, b('thigh'), b('shin')))
      // le coude plie autour d'un axe oblique : l'angle entre les deux os, et son signe d'après l'avant du bras
      const up = f.bones[b('fore')].p.clone().sub(f.bones[b('arm')].p).normalize(), low = f.bones[b('hand')].p.clone().sub(f.bones[b('fore')].p).normalize()
      const rest = axis(b('arm'), b('fore')), hinge = rest.clone().cross(axis(b('fore'), b('hand'))).normalize().applyQuaternion(f.bones[b('arm')].q)
      out[`coude ${side}`] = up.angleTo(low) * DEG * (up.cross(low).dot(hinge) < 0 ? -1 : 1)
      const thigh = f.bones[b('shin')].p.clone().sub(f.bones[b('thigh')].p).normalize().applyQuaternion(q.copy(f.bones.pelvis.q).invert())
      out[`hanche (flexion) ${side}`] = Math.acos(Math.max(-1, Math.min(1, -thigh.y))) * DEG * (thigh.z < 0 && thigh.y < 0 ? -1 : 1)
      out[`hanche (écart) ${side}`] = Math.asin(Math.max(-1, Math.min(1, thigh.x * (s === 'L' ? 1 : -1)))) * DEG
      out[`cheville ${side}`] = wrap(pitch(f, b('shin'), b('foot')))
      // poignet : l'angle entre l'avant-bras et la main, sans la rotation de l'avant-bras sur lui-même
      const palm = axis(b('fore'), b('hand')).applyQuaternion(f.bones[b('hand')].q)
      out[`poignet ${side}`] = f.bones[b('hand')].p.clone().sub(f.bones[b('fore')].p).normalize().angleTo(palm) * DEG
      const arm = f.bones[b('fore')].p.clone().sub(f.bones[b('arm')].p).normalize().applyQuaternion(q.copy(f.bones.chest.q).invert())
      out[`bras vers l’arrière ${side}`] = arm.z < 0 && arm.y < 0.3 ? Math.asin(Math.min(1, -arm.z)) * DEG : 0
    }
    return out
  }

  return function check(ex: Exercise) {
    const solve = makeSolver(rig, ex.grip ?? 0), tl = timeline(ex, solve), props = makeProps(ex.props ?? [], rig)
    const frame = (t: number) => frameAt(tl, solve, momentAt(tl, Math.max(0, Math.min(t, tl.duration - 1e-6))), ex.load)
    const broken: string[] = [], worst = new Map<string, Angle>(), extremes: Record<string, [number, number]> = {}
    // --- boucle : la dernière image et la première doivent se confondre, sans à-coup de vitesse
    const first = frame(0), last = frame(tl.duration), bones = Object.keys(first.bones) as BoneName[]
    const gap = Math.max(...bones.map((b) => first.bones[b].p.distanceTo(last.bones[b].p))), turn = Math.max(...bones.map((b) => first.bones[b].q.angleTo(last.bones[b].q))) * DEG
    // --- angles, dix fois par seconde et à chaque pose clé
    const times = [...tl.keys.map((k) => k.at), ...Array.from({ length: Math.ceil(tl.duration * 10) }, (_, i) => i / 10)]
    for (const t of times) {
      const f = frame(t)
      if (bones.some((b) => !Number.isFinite(f.bones[b].p.x + f.bones[b].q.w))) { broken.push(`position illisible à ${t.toFixed(2)} s`); break }
      for (const [name, value] of Object.entries(angles(f))) {
        const joint = name.replace(/ (gauche|droit)$/, ''), [lo, hi] = RANGES[joint], over = Math.max(lo - value, value - hi), e = (extremes[joint] ??= [Infinity, -Infinity])
        e[0] = Math.min(e[0], value); e[1] = Math.max(e[1], value)
        if (over > 0 && over > (worst.get(name)?.over ?? 0)) worst.set(name, { joint: name, value: Math.round(value), at: Math.round(t * 100) / 100, over })
      }
    }
    props.update(first)
    // --- signature : trajets des articulations sur une boucle, et les mêmes gauche-droite échangés
    const path = new Float32Array(PHASES * TRACK.length * 3), swap = new Float32Array(path.length)
    let move = 0, before: Frame | null = null
    for (let i = 0; i < PHASES; i++) {
      const f = frame((i / PHASES) * tl.duration)
      TRACK.forEach((b, k) => {
        const p = f.bones[b].p, o = (i * TRACK.length + k) * 3, other = f.bones[(b.endsWith('L') ? b.slice(0, -1) + 'R' : b.endsWith('R') ? b.slice(0, -1) + 'L' : b) as BoneName].p
        path.set([p.x, p.y, p.z], o); swap.set([-other.x, other.y, other.z], o)
        if (before) move = Math.max(move, before.bones[b].p.distanceTo(p))
      })
      before = f
    }
    return { gap, turn, move, broken, angles: [...worst.values()], extremes, keys: tl.keys.length, signature: { path, swap, props: JSON.stringify(ex.props ?? []), duration: tl.duration } satisfies Signature }
  }
}

/** Écart moyen entre deux gestes, en centimètres, au même point de la boucle (le meilleur des deux sens gauche-droite). */
export function distance(a: Signature, b: Signature, stop = Infinity): number {
  const mean = (x: Float32Array, y: Float32Array) => {
    let s = 0
    const n = x.length / 3
    for (let i = 0; i < x.length; i += 3) { s += Math.hypot(x[i] - y[i], x[i + 1] - y[i + 1], x[i + 2] - y[i + 2]); if ((s / n) * 10 > stop) return Infinity }
    return (s / n) * 10
  }
  return Math.min(mean(a.path, b.path), mean(a.path, b.swap))
}
