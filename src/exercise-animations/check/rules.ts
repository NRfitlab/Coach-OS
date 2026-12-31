// Règles biomécaniques : ce qu'un mouvement doit respecter du début à la fin, retour compris.
// Une règle générale vaut pour tout le catalogue ; RULES porte celles qui sont propres à un exercice.
import { Vector3 as V, Matrix4, type Mesh } from 'three'
import type { FullBody } from '../engine/body'
import { frameAt, makeSolver, momentAt, timeline, type Frame } from '../engine/pose'
import { makeProps } from '../engine/props'
import type { BoneName, Exercise } from '../engine/types'
import type { Defect, Kind } from './defects'
import { makeSkin } from './skin'

type Side = 'L' | 'R'
type Rule = {
  /** Côtés concernés (les deux par défaut). */
  side?: Side
  /** Flexion maximale du coude, et variation maximale, en degrés. */
  elbow?: number
  steady?: number
  /** Poses clés entre lesquelles `elbow` s'applique (tout le mouvement par défaut). */
  from?: number
  to?: number
  /** Le coude garde sa place par rapport au buste. */
  still?: true
  /** Flexion maximale du genou, en degrés. */
  knee?: number
  /** Au départ, la barre touche le haut du buste à hauteur des clavicules. */
  clavicles?: true
  /** Recul maximal du coude derrière le buste, en dm. */
  behind?: number
  /** Flexion du coude attendue au plus tendu et au plus fléchi : amplitude. */
  range?: readonly [open: number, closed: number]
  /** Accessoire que seuls ces os peuvent toucher. */
  only?: { prop: number; bones: RegExp }
  /** Hauteur maximale du bassin au point le plus bas, en dm : profondeur de descente. */
  low?: number
  /** Pieds tenus en l'air pendant tout l'exercice. */
  air?: true
  /** Trajet en ligne droite de la main. */
  line?: true
  /** Distance maximale entre la charge et la tête ou le cou au départ, en dm. */
  nearHead?: number
}
const TUCKED: Rule = { side: 'R', still: true }, PRESS: Rule = { clavicles: true }
export const RULES: Record<string, Rule> = {
  'reverse-curl': { range: [15, 120] }, 'incline-dumbbell-curl': { range: [15, 120] }, 'concentration-curl': { side: 'L', range: [25, 120] }, 'single-leg-hip-thrust': { elbow: 25 },
  'parallel-bar-dip': { range: [25, 95] }, 'weighted-dip': { range: [25, 95] }, 'assisted-dip': { range: [25, 95] },
  'straight-arm-pulldown': { elbow: 10, steady: 2 }, 'kettlebell-swing': { elbow: 10, steady: 2 }, 'medicine-ball-slam': { elbow: 12, from: 1, to: 4 },
  'cable-fly': { elbow: 25, steady: 2 }, 'rear-delt-fly': { elbow: 25, steady: 2 }, 'lateral-raise': { elbow: 25, steady: 2 },
  'cable-pull-through': { elbow: 12, steady: 2 }, 'step-calf-stretch': { knee: 10 },
  'cable-external-rotation': TUCKED, 'banded-external-rotation-at-side': TUCKED, 'banded-internal-rotation-at-side': TUCKED, 'skull-crusher': { still: true },
  'standing-calf-raise': { knee: 10 }, 'single-leg-calf-raise': { side: 'L', knee: 10 }, 'barefoot-heel-to-toe-rock': { knee: 10 },
  'push-press': PRESS, 'overhead-press': PRESS, 'z-press': PRESS, 'push-jerk': PRESS,
  'dumbbell-row': { side: 'L', behind: 0.9 }, 'lat-pulldown': { range: [35, 125] }, 'single-arm-lat-pulldown': { side: 'R', range: [20, 105] }, 'landmine-press': { side: 'R', range: [25, 125] },
  'russian-twist': { air: true }, 'seated-cable-row': { knee: 65 }, 'hip-thrust': { low: 3.3, only: { prop: 7, bones: /chest|clav|arm|neck/ } }, 'overhead-triceps-extension': { nearHead: 0.6 },
}

/** Distance signée d'un point à une forme, dans le repère de la forme. */
const distance = (shape: string, size: readonly number[], p: V) => {
  if (shape === 'sphere') return p.length() - size[0]
  const d = shape === 'box' ? [Math.abs(p.x) - size[0] / 2, Math.abs(p.y) - size[1] / 2, Math.abs(p.z) - size[2] / 2] : [Math.abs(p.x) - size[1] / 2, Math.hypot(p.y, p.z) - size[0]]
  return Math.min(Math.max(...d), 0) + Math.hypot(...d.map((v) => Math.max(v, 0)))
}

export function makeRuleCheck(body: FullBody) {
  const { rig } = body, skin = makeSkin(body), trunk = skin.pick('trunk', (b) => /chest|thorax|clav/.test(b)), head = skin.pick('head', (b) => /head|neck/.test(b)), rest = skin.pick('body', (b) => !/hand|fore/.test(b)), palms = [skin.pick('handL', (b) => b === 'handL'), skin.pick('handR', (b) => b === 'handR')]
  const sole = rig.ground - rig.joints.footL[1], SOLE = [new V(0, sole, -0.35), new V(0, sole, rig.joints.toesL[2] - rig.joints.footL[2])]
  const deg = 180 / Math.PI, sides: Side[] = ['L', 'R']

  return function check(ex: Exercise, slug: string): Defect[] {
    const solve = makeSolver(rig, ex.grip ?? 0), tl = timeline(ex, solve), shapes = ex.props ?? [], props = makeProps(shapes, rig), rule = RULES[slug] ?? {}, worst = new Map<Kind, Defect>()
    const note = (kind: Kind, d: number, part: string, at: number) => { const cm = Math.round(d * 10) / 10; if (cm > (worst.get(kind)?.cm ?? 0)) worst.set(kind, { kind, cm, part, at: Math.round(at * 100) / 100 }) }
    const matrix = (i: number) => (props.group.children[i] as Mesh).matrix
    const frame = (t: number): Frame => { const m = momentAt(tl, Math.min(t, tl.duration - 1e-6)), f = Object.assign(frameAt(tl, solve, m, ex.load), { key: m.i, u: m.u, loop: t / tl.duration }); props.update(f); return f }
    const mine = rule.side ? [rule.side] : sides
    const bend = (f: Frame, a: BoneName, b: BoneName, c: BoneName) => f.bones[b].p.clone().sub(f.bones[a].p).angleTo(f.bones[c].p.clone().sub(f.bones[b].p)) * deg
    const inTrunk = (f: Frame, p: V) => p.clone().sub(f.bones.chest.p).applyQuaternion(f.bones.chest.q.clone().normalize().invert())
    const rods = shapes.map((s, i) => ({ s, i })).filter(({ s }) => s.shape === 'line' && s.size[0] >= 0.15 && s.material === 'steel')
    const bar = shapes.findIndex((s) => s.at === 'hands' && s.shape === 'cylinder' && s.size[1] > 3)
    const held = shapes.map((s, i) => ({ s, i })).filter(({ s }) => bar < 0 && !rods.length && s.at === 'hands' && !s.path && ['cylinder', 'sphere', 'box'].includes(s.shape))
    const times = new Set(tl.keys.flatMap((k, i) => { const e = tl.keys[i + 1], n = tl.flow ? 1 : 10; return e ? Array.from({ length: n }, (_, j) => k.at + k.hold + ((e.at - k.at - k.hold) * j) / n) : [] }))
    const t0 = tl.keys[rule.from ?? 0].at, t1 = rule.to === undefined ? tl.duration : tl.keys[rule.to].at
    const elbows: number[][] = [[], []], spot: (V | null)[] = [null, null], slip: number[][] = [[], []], rodLen = rods.map(() => [Infinity, 0]), path: V[] = []
    let hips = Infinity
    let floor = Infinity, planted = false
    for (const t of times) {
      const f = frame(t), m = momentAt(tl, t)
      const active = t >= t0 - 1e-6 && t <= t1 + 1e-6
      mine.forEach((s, i) => {
        const e = bend(f, `arm${s}`, `fore${s}`, `hand${s}`), at = inTrunk(f, f.bones[`fore${s}`].p)
        if (active) {
          elbows[i].push(e)
          if (rule.elbow !== undefined) note('angle non tenu', e - rule.elbow, `coude ${s} trop fléchi`, t)
        }
        if (rule.knee !== undefined) note('angle non tenu', bend(f, `thigh${s}`, `shin${s}`, `foot${s}`) - rule.knee, `genou ${s} fléchi`, t)
        if (rule.behind !== undefined) note('coude mal placé', (-at.z - rule.behind) * 10, `coude ${s} trop en arrière`, t)
        if (rule.still) { spot[i] ??= at; note('coude mal placé', at.distanceTo(spot[i]!) * 10, `coude ${s} qui bouge`, t) }
      })
      rods.forEach(({ i, s }, k) => { const l = s.length ? hold(f, i, s.length) : new V().setFromMatrixColumn(matrix(i), 0).length(); rodLen[k] = [Math.min(rodLen[k][0], l), Math.max(rodLen[k][1], l)] })
      // --- mains sur une barre : elles la touchent et n'y glissent pas
      if (bar >= 0 && (ex.grip ?? 0) > 0) {
        const inv = new Matrix4().copy(matrix(bar)).invert()
        sides.forEach((s, i) => { const d = f.grips[s].clone().applyMatrix4(inv); note('contact perdu', Math.hypot(d.y, d.z) * 10, `main ${s} et barre`, t); slip[i].push(d.x) })
      }
      // --- une charge tenue à deux mains : la peau de chaque main la touche, sans y entrer
      if (held.length && (tl.keys.some((k) => Math.abs(k.at + k.hold - t) < 1e-6) || tl.flow)) {
        skin.pose(f)
        const inv = held.map(({ i }) => new Matrix4().copy(matrix(i)).invert()), p = new V()
        sides.forEach((s, h) => {
          let near = Infinity
          for (const v of palms[h]) held.forEach(({ s: q }, k) => {
            p.set(skin.P[v * 3], skin.P[v * 3 + 1], skin.P[v * 3 + 2]).applyMatrix4(inv[k])
            near = Math.min(near, distance(q.shape, q.size, p))
          })
          note('contact perdu', near * 10, `main ${s} et charge`, t); note('main dans la charge', -near * 10, `main ${s}`, t)
        })
      }
      hips = Math.min(hips, f.bones.pelvis.p.y)
      // --- le pied d'appui finit par toucher le sol ou son support
      const flat = tl.keys[m.i].flat
      for (const s of sides) if (flat.leg[s].tag === 'foot') { planted = true; for (const v of SOLE) floor = Math.min(floor, v.clone().applyQuaternion(f.bones[`foot${s}`].q.clone().normalize()).add(f.bones[`foot${s}`].p).y) }
      if (rule.line) path.push(f.grips.L.clone().lerp(f.grips.R, 0.5))
      if (rule.only) {
        skin.pose(f); const inv = new Matrix4().copy(matrix(rule.only.prop)).invert(), z = shapes[rule.only.prop].size, p = new V()
        for (const i of rest) { const b = rig.bones[skin.top[i]]; if (rule.only.bones.test(b)) continue; p.set(skin.P[i * 3], skin.P[i * 3 + 1], skin.P[i * 3 + 2]).applyMatrix4(inv); const g = Math.min(z[0] / 2 - Math.abs(p.x), z[1] / 2 - Math.abs(p.y), z[2] / 2 - Math.abs(p.z)); if (g > 0) note('appui interdit', g * 10 + 1, b, t) }
      }
    }
    if (rule.steady !== undefined) mine.forEach((_, i) => { const e = elbows[i]; note('angle non tenu', Math.max(...e) - Math.min(...e) - rule.steady!, `coude ${mine[i]} qui varie`, 0) })
    if (rule.range) { const [open, closed] = rule.range; mine.forEach((_, i) => { const e = elbows[i]; note('amplitude trop courte', Math.min(...e) - open, `bras ${mine[i]} pas assez tendu`, 0); note('amplitude trop courte', closed - Math.max(...e), `bras ${mine[i]} pas assez fléchi`, 0) }) }
    slip.forEach((x, i) => { if (x.length) note('prise qui glisse', (Math.max(...x) - Math.min(...x)) * 10, `main ${sides[i]}`, 0) })
    rodLen.forEach(([a, b], k) => note('barre qui s’allonge', (b - a) * 10, `accessoire ${rods[k].i}`, 0))
    if (planted && !rule.air && Number.isFinite(floor) && !shapes.some((s) => s.shape === 'box' && !s.background)) note('pieds en l’air', floor * 10, 'aucun contact avec le sol', 0)
    // un saut depuis une caisse se reçoit au sol
    if (/^(depth-jump|box-jump)$/.test(slug)) note('pieds en l’air', floor * 10, 'réception', 0)
    if (rule.low !== undefined) note('amplitude trop courte', (hips - rule.low) * 10, 'descente du bassin', 0)
    if (rule.line) { const d = path.reduce((a, b) => (b.distanceTo(path[0]) > a.distanceTo(path[0]) ? b : a)).clone().sub(path[0]).normalize(); for (const p of path) { const v = p.clone().sub(path[0]); note('trajet courbé', v.addScaledVector(d, -v.dot(d)).length() * 10, 'mains', 0) } }
    if (rule.clavicles || rule.nearHead) {
      const f = frame(0); skin.pose(f)
      if (rule.clavicles) {
        const c = f.bones.clavL.p.clone().lerp(f.bones.clavR.p, 0.5), b = new V().setFromMatrixPosition(matrix(bar)); let gap = Infinity
        for (let x = -2.2; x <= 2.2; x += 0.2) gap = Math.min(gap, skin.near(new V(x, 0, 0).applyMatrix4(matrix(bar)), trunk).gap - shapes[bar].size[0])
        note('mauvais départ', gap * 10, 'barre loin du buste', 0); note('mauvais départ', (Math.abs(b.y - c.y) - 0.4) * 10, 'barre pas à hauteur des clavicules', 0)
      }
      if (rule.nearHead) {
        let gap = Infinity
        shapes.forEach((s, i) => { if (s.at === 'hands' && s.shape === 'cylinder') for (let a = 0; a < 24; a++) for (const x of [-0.5, 0, 0.5]) gap = Math.min(gap, skin.near(new V(x * s.size[1], s.size[0] * Math.cos((a * Math.PI) / 12), s.size[0] * Math.sin((a * Math.PI) / 12)).applyMatrix4(matrix(i)), head).gap) })
        note('mauvais départ', (gap - rule.nearHead) * 10, 'charge loin de la tête', 0)
      }
    }
    props.dispose()
    return [...worst.values()]
    /** Longueur entre le pivot et la main, pour une barre rigide. */
    function hold(f: Frame, i: number, l: number) { const s = shapes[i], e = matrix(i), x = new V().setFromMatrixColumn(e, 0).normalize(), end = new V().setFromMatrixPosition(e).addScaledVector(x, l / 2), at = s.at === 'hands' ? f.grips.L.clone().lerp(f.grips.R, 0.5) : s.at === 'handL' ? f.grips.L : s.at === 'handR' ? f.grips.R : null; return at ? at.distanceTo(end) : l }
  }
}
