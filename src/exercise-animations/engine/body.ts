// Corps commun : lecture du fichier, points saillants, et correction des plis pour les poses de chaque exercice.
import { Matrix3, Matrix4, Quaternion, Vector3 } from 'three'
import { gunzipSync } from 'three/examples/jsm/libs/fflate.module.js'
import type { Bones, Rig } from './pose'
import type { BoneName, Morph, Morphs, P3 } from './types'

const ARRAYS = { Int16Array, Int8Array, Uint8Array, Uint16Array }
type Meta = Body['rig'] & { n: number; at: Record<string, [number, number, keyof typeof ARRAYS]> }
/** Ce qu'il faut pour afficher le corps. */
export type Body = { n: number; rig: Omit<Rig, 'skin'>; pos: Float32Array; read: (k: string) => InstanceType<(typeof ARRAYS)[keyof typeof ARRAYS]> }
/** Ce qu'il faut en plus pour calculer une animation. */
export type FullBody = Omit<Body, 'rig'> & { rig: Rig; start: Uint32Array; near: Uint32Array; mask: Float32Array }

export function readBody(file: ArrayBuffer): Body {
  const zip = new Uint8Array(file)
  // certains serveurs décompressent déjà le fichier en route
  const raw = zip[0] === 0x1f && zip[1] === 0x8b ? gunzipSync(zip) : zip
  const buf = raw.buffer as ArrayBuffer, base = raw.byteOffset
  const len = new DataView(buf, base).getUint32(0, true)
  const meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, base + 4, len))) as Meta
  const read: Body['read'] = (k) => { const [offset, length, type] = meta.at[k]; return new ARRAYS[type](buf, base + 4 + len + offset, length) }
  const n = meta.n, p16 = read('pos'), pos = new Float32Array(n * 3)
  for (let i = 0; i < n * 3; i++) pos[i] = (p16[i] / 32767) * 10
  return { n, rig: { bones: meta.bones, joints: meta.joints, ground: meta.ground, hands: meta.hands }, pos, read }
}

export function fullBody(body: Body): FullBody {
  const { n, pos, read, rig: meta } = body
  // voisins de chaque point, pour lisser la surface
  const idx = read('idx'), count = new Uint32Array(n + 1)
  const edges = new Set<number>()
  for (let i = 0; i < idx.length; i += 3) for (let k = 0; k < 3; k++) { const a = idx[i + k], b = idx[i + ((k + 1) % 3)]; edges.add(a * n + b); edges.add(b * n + a) }
  for (const e of edges) count[Math.floor(e / n) + 1]++
  for (let i = 0; i < n; i++) count[i + 1] += count[i]
  const start = count, fill = start.slice(), near = new Uint32Array(edges.size)
  for (const e of edges) { const a = Math.floor(e / n); near[fill[a]++] = e - a * n }

  const si = read('si'), sw = read('sw'), mask = new Float32Array(n), soft = meta.bones.map((b) => /pelvis|lumbar|waist|thorax|chest|neck|thigh|shin|clav|arm|fore/.test(b))
  const skin = Object.fromEntries(meta.bones.map((b) => [b, [] as Vector3[]])) as Rig['skin']
  const dirs: P3[] = []
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) if (x || y || z) dirs.push([x, y, z])
  const best = meta.bones.map(() => dirs.map(() => [-Infinity, 0]))
  for (let i = 0; i < n; i++) {
    let top = 0
    for (let k = 0; k < 4; k++) { if (soft[si[i * 4 + k]]) mask[i] += sw[i * 4 + k] / 255; if (sw[i * 4 + k] > sw[i * 4 + top]) top = k }
    if (sw[i * 4 + top] < 150) continue
    best[si[i * 4 + top]].forEach((b, d) => { const [x, y, z] = dirs[d], s = x * pos[i * 3] + y * pos[i * 3 + 1] + z * pos[i * 3 + 2]; if (s > b[0]) { b[0] = s; b[1] = i } })
  }
  meta.bones.forEach((b, j) => { for (const i of new Set(best[j].filter((x) => x[0] > -Infinity).map((x) => x[1]))) skin[b].push(new Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2])) })
  return { n, rig: { ...meta, skin }, pos, read, start, near, mask }
}

const MORPHS = ['fist', 'flat', 'hook', 'spread', 'toesSpread', 'bigToe', 'toesCurl'] as const satisfies readonly Morph[]
const LOOPS = 30
/**
 * Correction des plis d'une pose (« delta mush ») : la peau déformée est lissée, puis le relief d'origine lui est rendu.
 * Le calcul rend la main entre deux passes : l'écran ne se fige pas.
 */
export function makeFolds(body: FullBody) {
  const { n, pos, start, near, mask, rig } = body
  const list: number[] = []
  for (let i = 0; i < n; i++) if (mask[i] > 0.01 && start[i + 1] > start[i]) list.push(i)
  async function smooth(P: Float32Array, pause: () => Promise<void>) {
    let A = P.slice(), B = P.slice()
    for (let it = 0; it < LOOPS; it++) {
      for (const i of list) {
        let x = 0, y = 0, z = 0
        const a = start[i], b = start[i + 1], k = 1 / (b - a), w = 0.8 * mask[i], o = i * 3
        for (let j = a; j < b; j++) { const q = near[j] * 3; x += A[q]; y += A[q + 1]; z += A[q + 2] }
        B[o] = A[o] + w * (x * k - A[o]); B[o + 1] = A[o + 1] + w * (y * k - A[o + 1]); B[o + 2] = A[o + 2] + w * (z * k - A[o + 2])
      }
      const s = A; A = B; B = s
      if (it % 4 === 3) await pause()
    }
    return A
  }
  const idx = body.read('idx')
  const normals = (P: Float32Array) => {
    const N = new Float32Array(n * 3)
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3
      const x1 = P[b] - P[a], y1 = P[b + 1] - P[a + 1], z1 = P[b + 2] - P[a + 2], x2 = P[c] - P[a], y2 = P[c + 1] - P[a + 1], z2 = P[c + 2] - P[a + 2]
      const x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2
      for (const o of [a, b, c]) { N[o] += x; N[o + 1] += y; N[o + 2] += z }
    }
    return N
  }
  const U = new Vector3(), T = new Vector3(), W = new Vector3()
  const axes = (P: Float32Array, N: Float32Array, i: number) => {
    const o = i * 3, q = near[start[i]] * 3
    U.set(N[o], N[o + 1], N[o + 2]).normalize(); T.set(P[q] - P[o], P[q + 1] - P[o + 1], P[q + 2] - P[o + 2]); T.addScaledVector(U, -T.dot(U)).normalize(); W.crossVectors(U, T)
  }
  let local: Promise<Float32Array> | null = null
  const relief = async (pause: () => Promise<void>) => {
    const R = await smooth(pos, pause), N = normals(R), L = new Float32Array(n * 3), d = new Vector3()
    for (const i of list) { axes(R, N, i); d.set(pos[i * 3] - R[i * 3], pos[i * 3 + 1] - R[i * 3 + 1], pos[i * 3 + 2] - R[i * 3 + 2]); L[i * 3] = d.dot(U); L[i * 3 + 1] = d.dot(T); L[i * 3 + 2] = d.dot(W) }
    return L
  }
  const si = body.read('si'), sw = body.read('sw'), swell = body.read('nrm')
  const shapes = Object.fromEntries(MORPHS.map((k) => [k, body.read(k)])) as Record<Morph, Int16Array>
  const area = { hand: body.read('hv'), foot: body.read('fv') }
  /** Forme des mains et des orteils, en écarts du corps au repos. */
  const morph = (m: Morphs, add: (i: number, x: number, y: number, z: number) => void) => {
    for (const k of MORPHS) { const w = ((m[k] ?? 0) * 2) / 32767, S = shapes[k]; if (w) area[/oe/.test(k) ? 'foot' : 'hand'].forEach((i, j) => add(i, S[j * 3] * w, S[j * 3 + 1] * w, S[j * 3 + 2] * w)) }
  }
  const one = new Vector3(1, 1, 1)

  /** Écarts à ajouter au corps au repos, rangés pour la carte graphique (xyz) avec le gonflement du muscle (w). */
  async function folds(bones: Bones, shape: Morphs, pause: () => Promise<void>): Promise<Int16Array> {
    const L = await (local ??= relief(pause))
    const mats = rig.bones.map((b) => new Matrix4().compose(bones[b].p, bones[b].q as Quaternion, one).multiply(new Matrix4().makeTranslation(...(rig.joints[b].map((x) => -x) as [number, number, number]))).elements)
    const P = new Float32Array(n * 3), m = new Float32Array(16)
    const blend = (i: number) => { m.fill(0); for (let k = 0; k < 4; k++) { const w = sw[i * 4 + k] / 255; if (w) { const e = mats[si[i * 4 + k]]; for (let j = 0; j < 16; j++) m[j] += e[j] * w } } }
    for (let i = 0; i < n; i++) {
      blend(i); const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]
      for (let c = 0; c < 3; c++) P[i * 3 + c] = m[c] * x + m[4 + c] * y + m[8 + c] * z + m[12 + c]
    }
    await pause()
    const S = await smooth(P, pause), N = normals(S), out = new Int16Array(n * 4), v = new Vector3(), M = new Matrix3()
    const put = (i: number, x: number, y: number, z: number) => { out[i * 4] = x * 27306; out[i * 4 + 1] = y * 27306; out[i * 4 + 2] = z * 27306 }
    for (let i = 0; i < n; i++) out[i * 4 + 3] = swell[i * 4 + 3] * 258
    for (const i of list) {
      axes(S, N, i); const o = i * 3
      v.set(S[o], S[o + 1], S[o + 2]).addScaledVector(U, L[o]).addScaledVector(T, L[o + 1]).addScaledVector(W, L[o + 2])
      blend(i); M.set(m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]).invert()
      v.set(v.x - P[o], v.y - P[o + 1], v.z - P[o + 2]).applyMatrix3(M).multiplyScalar(mask[i])
      const l = v.length(); if (!(l < 1.15)) v.setLength(l ? 1.15 : 0)
      put(i, v.x, v.y, v.z)
    }
    const sum = new Map<number, [number, number, number]>()
    morph(shape, (i, x, y, z) => { const s = sum.get(i); if (s) { s[0] += x; s[1] += y; s[2] += z } else sum.set(i, [x, y, z]) })
    const lim = (x: number) => Math.max(-1.19, Math.min(1.19, x))
    for (const [i, [x, y, z]] of sum) put(i, lim(x), lim(y), lim(z))
    return out
  }
  /** Éclairage des mains fermées ou à plat. */
  function handNormals(shape: Morphs): Int8Array {
    const N = (body.read('nrm') as Int8Array).slice()
    const P = pos.slice(), seen = new Set<number>()
    morph(shape, (i, x, y, z) => { P[i * 3] += x; P[i * 3 + 1] += y; P[i * 3 + 2] += z; seen.add(i) })
    if (!seen.size) return N
    const F = normals(P)
    for (const i of seen) { const l = Math.hypot(F[i * 3], F[i * 3 + 1], F[i * 3 + 2]) || 1; for (let c = 0; c < 3; c++) N[i * 4 + c] = (F[i * 3 + c] / l) * 127 }
    return N
  }
  return { folds, handNormals }
}
export type { BoneName }
