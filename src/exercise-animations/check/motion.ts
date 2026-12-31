// Contrôle du mouvement entier, image par image : charge contre le corps, contacts obligatoires, membres de longueur fixe, pas de saut.
// Les distances sont prises en 3D sur la peau : deux formes superposées à l'écran sans se toucher ne comptent pas.
import { Matrix4, Quaternion, Vector3 as V, type Mesh } from 'three'
import type { FullBody } from '../engine/body'
import { frameAt, makeSolver, momentAt, timeline, type Frame } from '../engine/pose'
import { makeProps } from '../engine/props'
import type { Anchor, BoneName, Exercise, Shape } from '../engine/types'
import { RESTS } from './contacts'
import type { Defect } from './defects'
import { makeSkin } from './skin'

const LOADS = new Set(['cylinder', 'sphere', 'kettlebell'])
const held = (a: Anchor) => typeof a === 'string' && a.startsWith('hand')
const carried = (a: Anchor) => a === 'elbows' || a === 'upperArms' || (typeof a !== 'string' && a[0] === 'chest')
const LIMBS: [string, string][] = [['thigh', 'shin'], ['shin', 'foot'], ['arm', 'fore'], ['fore', 'hand']]
const STEP = 0.1, FAST = 1 / 60

/** La charge remplacée par des petites boules : [centre dans son repère, rayon]. */
function balls(s: Shape): [V, number][] {
  if (s.shape === 'sphere') return [[new V(), s.size[0]]]
  if (s.shape === 'kettlebell') return [[new V(0, -s.size[0] - 0.62, 0), s.size[0]]]
  const [r, l] = s.size, out: [V, number][] = []
  if (l > r * 2) { const h = Math.min(l / 2, 5) - r / 2; for (let i = 0, n = Math.ceil((2 * h) / 0.25); i <= n; i++) out.push([new V(-h + (2 * h * i) / n, 0, 0), r]) }
  else for (const k of [0.5, 1]) for (let a = 0; a < 12; a++) out.push([new V(0, (r * k - l / 2 * k) * Math.cos(a * Math.PI / 6), (r * k - l / 2 * k) * Math.sin(a * Math.PI / 6)), l / 2])
  return out
}

export function makeMotionCheck(body: FullBody) {
  const { rig } = body, skin = makeSkin(body), J = (b: BoneName) => new V(...rig.joints[b])
  // un point de peau sur deux suffit ; la main qui tient la charge la touche forcément
  const flesh = skin.pick('flesh', (b) => !/toes/.test(b)).filter((_, i) => i % 2 === 0)
  const sole = rig.ground - rig.joints.footL[1], SOLE = [new V(0, sole, -0.35), new V(0, sole, rig.joints.toesL[2] - rig.joints.footL[2])]
  const size = LIMBS.flatMap(([a, b]) => (['L', 'R'] as const).map((s) => [`${a}${s}`, `${b}${s}`] as [BoneName, BoneName])).map(([a, b]) => ({ a, b, l: J(a).distanceTo(J(b)) }))

  return function check(ex: Exercise, slug: string): Defect[] {
    const solve = makeSolver(rig, ex.grip ?? 0), tl = timeline(ex, solve), shapes = ex.props ?? [], props = makeProps(shapes, rig), worst = new Map<string, Defect>()
    const note = (kind: Defect['kind'], d: number, part: string, at: number) => { const cm = Math.round(d * 100) / 10; if (cm > (worst.get(kind)?.cm ?? 0)) worst.set(kind, { kind, cm, part, at: Math.round(at * 100) / 100 }) }
    const matrix = (i: number) => (props.group.children[i] as Mesh).matrix
    const frame = (t: number): Frame => {
      const m = momentAt(tl, Math.min(t, tl.duration - 1e-6)), f = Object.assign(frameAt(tl, solve, m, ex.load), { key: m.i, u: m.u, loop: t / tl.duration })
      props.update(f)
      return f
    }
    const loads = shapes.map((s, i) => ({ s, i, balls: balls(s) })).filter(({ s }) => LOADS.has(s.shape) && !s.background && !s.path && s.material !== 'pad' && (held(s.at) || carried(s.at)))
    const bars = loads.filter(({ s }) => s.shape === 'cylinder' && s.size[1] > 5)
    const plates = shapes.map((s, i) => ({ s, i })).filter(({ s }) => s.shape === 'box' && (s.at === 'feet' || (typeof s.at !== 'string' && /^foot/.test(String(s.at[0]))) ) && Math.min(...s.size) < 0.6 && s.size[2] > 1.5)
    const rest = RESTS[slug], p = new V(), q = new V(), inv = new Matrix4()
    const lowest: { y: number; gap: number; at: number } = { y: Infinity, gap: 0, at: 0 }

    // --- images régulières, plus chaque pose clé
    const times = new Set<number>()
    tl.keys.forEach((k, i) => { times.add(k.at); const e = tl.keys[i + 1]; if (e) for (let t = k.at + k.hold; t < e.at; t += STEP) times.add(t) })
    let slide: { from: V; to: V; n: V } | null = null
    for (const t of times) {
      const f = frame(t)
      for (const { a, b, l } of size) note('membre qui s’allonge', Math.abs(f.bones[a].p.distanceTo(f.bones[b].p) - l), a, t)
      if (loads.length) skin.pose(f)
      for (const { s, i, balls: points } of loads) {
        let near = Infinity
        for (const [c, r] of points) {
          const n = skin.near(p.copy(c).applyMatrix4(matrix(i)), flesh)
          if (/^hand/.test(n.bone)) continue
          note(n.bone === 'head' ? 'charge dans la tête' : 'charge dans le corps', r - n.gap, `${s.shape} dans ${n.bone}`, t)
          near = Math.min(near, n.gap - r)
        }
        if (carried(s.at) && s.shape === 'cylinder' && s.size[1] > 5) note('contact perdu', near, `barre et ${typeof s.at === 'string' ? s.at : 'buste'}`, t)
      }
      // --- mains qui tiennent une barre portée par le corps
      if ((ex.grip ?? 0) > 0) for (const { s, i } of bars) if (carried(s.at)) {
        inv.copy(matrix(i)).invert()
        for (const h of ['L', 'R'] as const) { const d = q.copy(f.grips[h]).applyMatrix4(inv), gap = Math.hypot(d.y, d.z); if (s.at !== 'elbows' && gap < 2) note('contact perdu', gap - 0.1, `main ${h} et barre`, t) }
      }
      // --- mains à plat de part et d'autre d'une charge
      if ((ex.grip ?? 0) < 0 && loads.some(({ s }) => s.at === 'hands')) for (const h of ['L', 'R'] as const) {
        let gap = Infinity
        for (const { s, i } of loads) { inv.copy(matrix(i)).invert(); const d = q.copy(f.grips[h]).applyMatrix4(inv); gap = Math.min(gap, s.shape === 'cylinder' ? Math.hypot(Math.max(0, Math.abs(d.x) - s.size[1] / 2), Math.max(0, Math.hypot(d.y, d.z) - s.size[0])) : d.length() - s.size[0]) }
        note('contact perdu', gap, `main ${h} et charge`, t)
      }
      // --- pied sur une plateforme mobile : semelle à plat, et plateforme poussée face à elle
      for (const { s, i } of plates) {
        inv.copy(matrix(i)).invert()
        const thin = s.size.indexOf(Math.min(...s.size)), sides = s.at === 'feet' ? ['L', 'R'] : [String((s.at as readonly unknown[])[0]).at(-1)!]
        for (const side of sides) for (const v of SOLE) {
          const b = f.bones[`foot${side}` as BoneName], d = p.copy(v).applyQuaternion(b.q as Quaternion).add(b.p).applyMatrix4(inv).toArray()
          note('contact perdu', Math.hypot(...d.map((x, k) => (k === thin ? Math.abs(Math.abs(x) - s.size[k] / 2) : Math.max(0, Math.abs(x) - s.size[k] / 2)))), `pied ${side} et plateforme`, t)
        }
        const c = new V().setFromMatrixPosition(matrix(i))
        if (!slide) slide = { from: c, to: c, n: new V().setFromMatrixColumn(matrix(i), thin) }
        else if (c.distanceTo(slide.from) > slide.to.distanceTo(slide.from)) slide.to = c
      }
      // --- barre qui doit se poser sur des butées en bas
      if (rest) {
        const c = new V().setFromMatrixPosition(matrix(rest.bar)), top = Math.max(...rest.on.map((i) => (shapes[i].at as readonly number[])[1] + shapes[i].size[1] / 2)), gap = c.y - shapes[rest.bar].size[0] - top
        note('contact perdu', -gap - 0.02, 'barre dans les butées', t)
        if (c.y < lowest.y) Object.assign(lowest, { y: c.y, gap, at: t })
      }
    }
    if (rest) note('contact perdu', lowest.gap, 'barre au-dessus des butées', lowest.at)
    if (slide && slide.to.distanceTo(slide.from) > 0.5) note('plateforme de travers', (Math.acos(Math.min(1, Math.abs(slide.to.clone().sub(slide.from).normalize().dot(slide.n)))) * 18) / Math.PI, 'glisse au lieu de pousser', 0)

    // --- à-coup : la vitesse d'une articulation change d'un seul coup au passage d'une pose
    const h = 1 / 120, still = (t: number) => { const b = frameAt(tl, solve, momentAt(tl, t), ex.load).bones; return rig.bones.map((k) => b[k].p) }
    for (const k of tl.keys) for (const t of k.hold ? [k.at, k.at + k.hold] : [k.at]) {
      const [a, b, c, d] = [-2, -1, 1, 2].map((i) => still(t + i * h))
      rig.bones.forEach((name, i) => note('à-coup', d[i].clone().sub(c[i]).sub(b[i].clone().sub(a[i])).length() / h, name, t))
    }

    // --- à-coups, à la vitesse d'affichage
    let before: V[] | null = null, speed: V[] | null = null
    const n = Math.round(tl.duration / FAST), main = loads.map(({ i }) => i)
    const points = (f: Frame) => [...rig.bones.map((b) => f.bones[b].p.clone()), ...main.map((i) => new V().setFromMatrixPosition(matrix(i)))]
    for (let k = 0; k <= n + 1; k++) {
      const now = points(frame(((k % n) * tl.duration) / n)), v: V[] | null = before && now.map((x, i) => x.clone().sub(before![i]))
      if (v && speed) v.forEach((x, i) => note('saut brusque', x.distanceTo(speed![i]), rig.bones[i] ?? 'charge', ((k % n) * tl.duration) / n))
      before = now; speed = v
    }
    props.dispose()
    return [...worst.values()]
  }
}
