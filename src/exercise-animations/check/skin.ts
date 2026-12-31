// Peau du corps dans une pose, et distance signée d'un point à cette peau. Sans affichage 3D.
import { Matrix4, Vector3 as V } from 'three'
import type { FullBody } from '../engine/body'
import type { Frame } from '../engine/pose'
import type { BoneName } from '../engine/types'

/** `gap` : distance à la peau, négative à l'intérieur du corps. */
export type Near = { gap: number; bone: BoneName }

export function makeSkin(body: FullBody) {
  const { n, pos, rig } = body, si = body.read('si'), sw = body.read('sw'), nrm = body.read('nrm')
  const top = new Uint8Array(n)
  for (let i = 0; i < n; i++) { let b = 0; for (let k = 1; k < 4; k++) if (sw[i * 4 + k] > sw[i * 4 + b]) b = k; top[i] = si[i * 4 + b] }
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), one = new V(1, 1, 1)

  /** Calcule la peau de la pose `f` ; les distances demandées ensuite s'y rapportent. */
  function pose(f: Frame) {
    const mats = rig.bones.map((b) => new Matrix4().compose(f.bones[b].p, f.bones[b].q.clone().normalize(), one).multiply(new Matrix4().makeTranslation(...(rig.joints[b].map((x) => -x) as [number, number, number]))).elements)
    const m = new Float64Array(16)
    for (let i = 0; i < n; i++) {
      m.fill(0)
      for (let k = 0; k < 4; k++) { const w = sw[i * 4 + k] / 255; if (w) { const e = mats[si[i * 4 + k]]; for (let j = 0; j < 16; j++) m[j] += e[j] * w } }
      const o = i * 3, x = pos[o], y = pos[o + 1], z = pos[o + 2], a = nrm[i * 4], b = nrm[i * 4 + 1], c = nrm[i * 4 + 2]
      for (let r = 0; r < 3; r++) { P[o + r] = m[r] * x + m[4 + r] * y + m[8 + r] * z + m[12 + r]; N[o + r] = m[r] * a + m[4 + r] * b + m[8 + r] * c }
    }
  }
  const sets = new Map<string, Uint32Array>()
  /** Points de peau des os retenus par `keep`. */
  const pick = (key: string, keep: (b: BoneName) => boolean): Uint32Array => {
    let s = sets.get(key)
    if (!s) { const ok = rig.bones.map(keep), l: number[] = []; for (let i = 0; i < n; i++) if (ok[top[i]]) l.push(i); s = Uint32Array.from(l); sets.set(key, s) }
    return s
  }
  function near(p: V, set: Uint32Array): Near {
    let best = Infinity, at = 0
    for (let j = 0; j < set.length; j++) { const o = set[j] * 3, x = p.x - P[o], y = p.y - P[o + 1], z = p.z - P[o + 2], d = x * x + y * y + z * z; if (d < best) { best = d; at = set[j] } }
    const o = at * 3, l = Math.hypot(N[o], N[o + 1], N[o + 2]) || 1, dot = ((p.x - P[o]) * N[o] + (p.y - P[o + 1]) * N[o + 1] + (p.z - P[o + 2]) * N[o + 2]) / l
    const d = Math.sqrt(best)
    // dehors et presque dans le plan de la peau : la distance au plan est plus juste que celle au point voisin
    return { gap: dot < 0 ? Math.max(-d, Math.min(dot, 0)) : d < 0.5 ? dot : d, bone: rig.bones[top[at]] }
  }
  return { pose, pick, near, P, top }
}
export type Skin = ReturnType<typeof makeSkin>
