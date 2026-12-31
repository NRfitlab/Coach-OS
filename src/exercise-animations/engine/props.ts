// Matériel : quelques formes simples, attachées aux mains, à un os ou au sol.
import {
  BoxGeometry, BufferGeometry, CatmullRomCurve3, CylinderGeometry, Group, Matrix4, Mesh, MeshStandardMaterial, Quaternion, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 as V,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Frame, Rig } from './pose'
import type { Anchor, BoneName, Material, P3, Shape } from './types'

const LOOK: Record<Material, [color: string, roughness: number, metalness: number]> = {
  steel: ['#a9adb3', 0.38, 0.55], dark: ['#4a4d54', 0.7, 0], pad: ['#5b6069', 0.85, 0], wood: ['#8c7a62', 0.8, 0], wall: ['#54585f', 0.95, 0], band: ['#c9a24a', 0.7, 0], strap: ['#8b919b', 0.8, 0], accent: ['#dfe95f', 0.6, 0],
}
/** Élastiques et sangles : dessinés en dernier, par-dessus le corps. Un membre ne les cache jamais. */
const OVER = new Set<Material>(['band', 'strap'])
const materials = new Map<Material, MeshStandardMaterial>()
const material = (m: Material) => {
  let x = materials.get(m)
  if (!x) { const [color, roughness, metalness] = LOOK[m]; x = new MeshStandardMaterial({ color, roughness, metalness }); if (OVER.has(m)) { x.transparent = true; x.depthTest = false }; materials.set(m, x) }
  return x
}
const rad = Math.PI / 180
/** Distance entre l'axe de l'os et celui d'une barre posée sur la peau. */
const CROOK = 0.75, ON_ARM = 0.57

function meshOf(s: Shape): Mesh | Group {
  const z = s.size, mat = material(s.material)
  let g: BufferGeometry
  if (s.shape === 'box') { const r = Math.min(0.12, Math.min(z[0], z[1], z[2]) * 0.3); g = r > 0.03 ? new RoundedBoxGeometry(z[0], z[1], z[2], 3, r) : new BoxGeometry(z[0], z[1], z[2]) }
  else if (s.shape === 'cylinder') g = new CylinderGeometry(z[0], z[0], z[1], 40).rotateZ(Math.PI / 2)
  else if (s.shape === 'sphere') g = new SphereGeometry(z[0], 36, 24)
  else if (s.shape === 'line') g = new CylinderGeometry(z[0], z[0], 1, 12).rotateZ(Math.PI / 2)
  else if (s.shape === 'rope') g = new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * Math.PI; return new V(Math.cos(a) * 0.5, -(Math.sin(a) ** 0.7), 0) })), 60, z[0] / 7, 8)
  else {
    // kettlebell : l'origine est au milieu de la poignée
    const k = z[0], out = new Group()
    const ball = new Mesh(new SphereGeometry(k, 32, 24), mat); ball.position.y = -k - 0.62
    const ring = new Mesh(new TorusGeometry(0.5, 0.15, 14, 32), material('steel')); ring.position.y = -0.5; ring.scale.set(1.15, 1, 1)
    out.add(ball, ring)
    return out
  }
  const mesh = new Mesh(g, mat)
  if (OVER.has(s.material)) mesh.renderOrder = 1
  return mesh
}

export type PropSet = { group: Group; update(f: Frame): void; points(f: Frame): V[]; dispose(): void }

export function makeProps(shapes: readonly Shape[], rig: Pick<Rig, 'hands'>): PropSet {
  const group = new Group()
  const items = shapes.map((s) => {
    const mesh = meshOf(s); mesh.matrixAutoUpdate = false; group.add(mesh)
    const r = s.rotate ?? [0, 0, 0], o = s.offset ?? [0, 0, 0]
    const spin = new Quaternion().setFromAxisAngle(new V(0, 1, 0), r[1] * rad).multiply(new Quaternion().setFromAxisAngle(new V(1, 0, 0), r[0] * rad)).multiply(new Quaternion().setFromAxisAngle(new V(0, 0, 1), r[2] * rad))
    return { s, mesh, local: new Matrix4().compose(new V(...o), spin, new V(1, 1, 1)) }
  })
  const frame = (a: Anchor, f: Frame): { p: V; q: Quaternion } => {
    const b = f.bones
    if (a === 'hands') {
      const p = f.grips.L.clone().lerp(f.grips.R, 0.5), x = f.grips.L.clone().sub(f.grips.R)
      if (x.length() < 1.2 || x.x < 0.2 * x.length()) return { p, q: new Quaternion() }
      return { p, q: new Quaternion().setFromUnitVectors(new V(1, 0, 0), x.normalize()) }
    }
    if (a === 'feet') return { p: b.footL.p.clone().lerp(b.footR.p, 0.5), q: b.footL.q }
    if (a === 'handL' || a === 'handR') {
      const s = a === 'handL' ? 'L' : 'R', h = rig.hands[s], q = b[a].q
      // axe de la poignée : du petit doigt vers le pouce ; y : du poignet vers les doigts
      const y = new V(...h.fingers).applyQuaternion(q).negate(), x = new V(...h.thumb).applyQuaternion(q), z = new V().crossVectors(x, y)
      return { p: f.grips[s], q: new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z)) }
    }
    if (a === 'elbows' || a === 'upperArms') {
      const at = (s: 'L' | 'R') => {
        const sh = b[`arm${s}`].p, el = b[`fore${s}`].p, u = el.clone().sub(sh).normalize()
        // pli du coude : entre le bras et l'avant-bras ; haut du bras : sur le dessus
        if (a === 'elbows') return el.clone().addScaledVector(b[`hand${s}`].p.clone().sub(el).normalize().sub(u).normalize(), CROOK)
        return sh.clone().addScaledVector(u, 1.25).addScaledVector(new V(0, 1, 0).addScaledVector(u, -u.y).normalize(), ON_ARM)
      }
      const l = at('L'), r = at('R')
      return { p: l.clone().lerp(r, 0.5), q: new Quaternion().setFromUnitVectors(new V(1, 0, 0), l.sub(r).normalize()) }
    }
    if (typeof a[0] === 'string') { const o = b[a[0] as BoneName]; return { p: new V(a[1], a[2], a[3] as number).applyQuaternion(o.q).add(o.p), q: o.q } }
    return { p: new V(...(a as P3)), q: new Quaternion() }
  }
  const M = new Matrix4(), one = new V(1, 1, 1), none = new Quaternion()
  const update = (f: Frame) => {
    for (const { s, mesh, local } of items) {
      const a = frame(s.at, f)
      if (s.along) {
        const y = f.bones.foreL.p.clone().lerp(f.bones.foreR.p, 0.5).sub(a.p).normalize(), x = new V(1, 0, 0).addScaledVector(y, -y.x).normalize()
        a.q = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, new V().crossVectors(x, y)))
      }
      const spun = s.turns ? new Quaternion().setFromAxisAngle(new V(1, 0, 0), 2 * Math.PI * s.turns * (f.loop ?? 0)) : null
      if (s.path) {
        const i = f.key ?? 0, from = s.path[i % s.path.length], to = s.path[(i + 1) % s.path.length]
        if (from || (to && f.u)) { a.p = (from ? new V(...from) : a.p.clone()).lerp(to ? new V(...to) : a.p, f.u ?? 0); a.q = none }
      }
      if (s.shape === 'rope') {
        const w = Math.max(1, f.grips.L.distanceTo(f.grips.R)), r = a.p.y - 0.12
        mesh.matrix.compose(a.p, spun ?? none, new V(w, r, r)); mesh.updateMatrixWorld(true); continue
      }
      if (spun) a.q = spun
      if (s.shape === 'line' && s.end) {
        const e = frame(s.end, f), p = new V(...(s.offset ?? [0, 0, 0])).applyQuaternion(s.level ? none : a.q).add(a.p), d = e.p.clone().sub(p), l = Math.max(0.01, d.length())
        if (s.length) p.addScaledVector(d, 1 - s.length / l), d.setLength(s.length)
        mesh.matrix.compose(p.clone().lerp(e.p, 0.5), new Quaternion().setFromUnitVectors(new V(1, 0, 0), d.divideScalar(s.length ?? l)), new V(s.length ?? l, 1, 1))
      } else {
        if (s.swing) {
          const i = f.key ?? 0, w = s.swing, from = w[i % w.length], deg = from + (w[(i + 1) % w.length] - from) * (f.u ?? 0)
          // les deux mains sont en miroir : la charge tourne du côté du dos de la main pour chacune
          const sign = s.at === 'handR' ? -1 : 1, slid = Math.min(1, Math.max(0, deg / 120))
          // la poignée glisse vers le talon de la main quand la boule se pose sur l'avant-bras
          a.p = a.p.clone().add(new V(0, 0.3 * slid, -0.2 * sign * slid).applyQuaternion(a.q))
          a.q = a.q.clone().multiply(new Quaternion().setFromAxisAngle(new V(1, 0, 0), sign * deg * rad))
        }
        mesh.matrix.copy(M.compose(a.p, s.level ? none : a.q, one)).multiply(local)
      }
      mesh.updateMatrixWorld(true)
    }
  }
  return {
    group, update,
    points(f) {
      update(f)
      const out: V[] = []
      for (const { s, mesh } of items) {
        if (s.background) continue
        const [a, b = a, c = a] = s.size, h: P3 = s.shape === 'box' ? [a / 2, b / 2, c / 2] : s.shape === 'cylinder' ? [b / 2, a * 0.8, a * 0.8] : s.shape === 'line' ? [0.5, 0, 0] : [a, a, a]
        for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) out.push(new V(x * h[0], y * h[1], z * h[2]).applyMatrix4(mesh.matrix))
      }
      return out
    },
    dispose() { group.traverse((m) => { if (m instanceof Mesh) (m.geometry as BufferGeometry).dispose() }) },
  }
}
