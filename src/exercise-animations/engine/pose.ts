// Solveur commun : une pose (angles, appuis, prises) -> position et rotation de chaque os.
// Les longueurs des membres ne changent jamais ; un pied ou une main posés restent à leur place.
import { Matrix4, Quaternion as Q, Vector3 as V } from 'three'
import type { Arm, BoneName, Dir, Ease, Exercise, Leg, Morphs, P3, Point, Pose, Step } from './types'

export type Rig = {
  bones: BoneName[]
  joints: Record<BoneName, P3>
  ground: number
  hands: Record<Side, { fingers: P3; thumb: P3; palm: P3 }>
  /** Points saillants de la peau, par os. */
  skin: Record<BoneName, V[]>
}
export type Bones = Record<BoneName, { p: V; q: Q }>
/** `key`, `u`, `loop` : pose de départ du trajet, avancement du trajet et de la boucle. */
export type Frame = { trunk?: number[];  key?: number; u?: number; loop?: number; bones: Bones; grips: Record<Side, V>; reach: number; com: V; support: V | null }
type Side = 'L' | 'R'
const SIDES: Side[] = ['L', 'R']
const SIGN = { L: 1, R: -1 }
const X = new V(1, 0, 0), Y = new V(0, 1, 0), Z = new V(0, 0, 1)

const rad = Math.PI / 180
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const mix = (a: number, b: number, u: number) => a + (b - a) * u
const rot = (axis: V, deg: number) => new Q().setFromAxisAngle(axis, deg * rad)
const basis = (dir: V, hinge: V) => {
  const y = dir.clone().normalize(), x = hinge.clone().addScaledVector(y, -hinge.dot(y)).normalize()
  return new Matrix4().makeBasis(x, y, new V().crossVectors(x, y))
}
/** Rotation qui amène l'os (direction d0, charnière h0) sur (d1, h1). */
const turn = (d0: V, h0: V, d1: V, h1: V) => new Q().setFromRotationMatrix(basis(d1, h1).multiply(basis(d0, h0).transpose()))
const across = (v: V, axis: V) => v.clone().addScaledVector(axis, -v.dot(axis))

export const EASES: Record<Ease, (x: number) => number> = {
  smooth: (x) => x * x * x * (x * (6 * x - 15) + 10),
  push: (x) => x * x,
  land: (x) => 1 - (1 - x) ** 2,
  linear: (x) => x,
}

// ---------- Mise à plat d'une pose : des nombres à interpoler, et des étiquettes qui disent comment les lire
const TRUNK = ['x', 'y', 'z', 'depth', 'on', 'px', 'py', 'pz', 'tilt', 'turn', 'roll', 'bend', 'side', 'twist', 'nf', 'ns', 'nt', 'gaze', 'chin', 'shrug', 'protract', 'lock'] as const
type TrunkKey = (typeof TRUNK)[number]
/** `fixed` : buts déjà résolus dans le monde (trajet arrondi). */
type Part = { tag: string; bone?: BoneName; n: number[]; leg?: LegGoal; arm?: ArmGoal }
type ArmPart = Part & { look: 'rest' | 'thumb' | 'flat'; o: number[]; local?: boolean; flex?: number; arc?: boolean; still?: boolean; pivot?: boolean }
export type Flat = { shape?: Morphs; root: { y: 'stand' | 'abs' | 'on' | 'pin'; pin?: BoneName; fixX: boolean; fixZ: boolean }; t: number[]; leg: Record<Side, Part>; arm: Record<Side, ArmPart> }

const DIRS: Record<Exclude<Dir, P3>, P3> = { in: [-1, 0, 0], out: [1, 0, 0], up: [0, 1, 0], down: [0, -1, 0], fwd: [0, 0, 1], back: [0, 0, -1] }
const dir = (d: Dir): P3 => (typeof d === 'string' ? DIRS[d] : d)
const point = (p: Point): { bone?: BoneName; at: number[] } =>
  typeof p[0] === 'string' ? { bone: p[0], at: [p[1], p[2], p[3] as number] } : { at: [...(p as P3)] }

function flatLeg(l: Leg): Part {
  const knee = l.knee ?? [0, 0, 0]
  if (l.ankle) {
    const { bone, at } = point(l.ankle)
    return { tag: 'ankle', bone, n: [...at, ...knee, l.point ?? 0, l.spin ?? 0, l.invert ?? 0] }
  }
  if (l.foot) return { tag: 'foot', n: [l.foot[0], l.h ?? 0, l.foot[1], ...knee, l.yaw ?? 8, l.heel ?? 0, l.invert ?? 0, l.toes ?? 0, l.onBall ? 1 : 0] }
  return { tag: 'free', n: [l.hip ?? 0, l.abd ?? 3, l.rot ?? 6, l.bend ?? 4, l.point ?? 12, l.spin ?? 0, l.invert ?? 0, l.toes ?? 0] }
}
const flatArm = (a: Arm): ArmPart => ({ ...armPart(a), local: a.local, flex: a.flex, arc: a.arc, still: a.still, pivot: a.pivot })
function armPart(a: Arm): ArmPart {
  const look = a.fingers || a.palm ? 'flat' : a.thumb ? 'thumb' : 'rest'
  const o = look === 'flat' ? [...dir(a.fingers ?? 'fwd'), ...dir(a.palm ?? 'down')] : look === 'thumb' ? [...dir(a.thumb!), 0, 0, 0] : [0, 0, 0, 0, 0, 0]
  o.push(...(a.wrist ?? [0, 0]))
  if (a.hang) return { tag: a.hang[1] === undefined ? 'drop' : 'hang', n: [a.hang[0], a.hang[1] ?? 0, ...(a.elbow ?? [0.2, 0, -1])], look, o }
  if (a.reach) return { tag: 'reach', n: [...a.reach, ...(a.elbow ?? [1, 0, 0.3])], look, o }
  if (a.hand) {
    const { bone, at } = point(a.hand)
    return { tag: 'hand', bone, n: [...at, ...(a.elbow ?? [0.6, -0.7, -0.5])], look, o }
  }
  return { tag: 'free', n: [a.up ?? 6, a.plane ?? 60, a.turn ?? 0, a.bend ?? 12], look, o }
}
const MODES: (readonly string[])[] = [['foot', 'h', 'heel', 'yaw', 'knee', 'invert', 'toes', 'onBall'], ['ankle', 'knee', 'point', 'spin', 'invert'], ['hip', 'abd', 'rot', 'bend', 'point', 'spin', 'invert', 'toes'], ['hand', 'elbow', 'local', 'pivot'], ['hang', 'elbow'], ['reach', 'elbow'], ['up', 'plane', 'turn', 'bend']]
const HEADS = ['foot', 'ankle', 'hip', 'hand', 'hang', 'reach', 'up']
/** Un membre décrit en partie complète celui de départ ; s'il change de mode (libre, posé, tenu), il le remplace. */
function over<T extends object>(base: T | undefined, next: T | undefined): T {
  if (!base || !next) return { ...base, ...next } as T
  const head = HEADS.find((h) => h in next), old = HEADS.find((h) => h in base)
  if (!head || head === old) {
    // un pied reposé ailleurs se pose au sol : il ne garde pas la hauteur de l'appui qu'il quitte
    const { h, ...ground } = base as T & { h?: number }
    return { ...(head === 'foot' && h ? ground : base), ...next } as T
  }
  const drop = new Set(MODES.flat())
  const kept = Object.fromEntries(Object.entries(base).filter(([k]) => !drop.has(k)))
  return { ...kept, ...next } as T
}
/** Une consigne commune aux deux côtés s'écrit pour la gauche : à droite, « collé à la cuisse gauche » devient « à la cuisse droite ». */
const toRight = (p?: Point): Point | undefined => (p && typeof p[0] === 'string' && p[0].endsWith('L') ? [`${p[0].slice(0, -1)}R` as BoneName, p[1], p[2], p[3] as number] : p)
const split = (p: Pose): Pose => {
  const { arms, legs, ...rest } = p
  const armsR = arms?.hand ? { ...arms, hand: toRight(arms.hand) } : arms, legsR = legs?.ankle ? { ...legs, ankle: toRight(legs.ankle) } : legs
  return { ...rest, armL: over(arms, p.armL), armR: over(armsR, p.armR), legL: over(legs, p.legL), legR: over(legsR, p.legR) }
}
const ROOT = ['y', 'on', 'pin', 'depth'] as const
/** Complète une pose avec la pose de départ. */
export function complete(start: Pose, to?: Pose): Pose {
  const a = split(start)
  if (!to) return a
  const b = split(to), base = { ...a }
  if (ROOT.some((k) => k in b)) for (const k of ROOT) delete base[k]
  if ('tilt' in b) delete base.bar
  if ('pin' in b) { delete base.x; delete base.z }
  return { ...base, ...b, armL: over(a.armL, b.armL), armR: over(a.armR, b.armR), legL: over(a.legL, b.legL), legR: over(a.legR, b.legR) }
}
export function flatten(p: Pose): Flat {
  const pin = p.pin ? point(p.pin) : undefined
  const y = pin ? 'pin' : p.on !== undefined ? 'on' : p.y !== undefined ? 'abs' : 'stand'
  const legL = flatLeg(p.legL ?? {}), legR = flatLeg(p.legR ?? {})
  const v: Record<TrunkKey, number> = {
    x: p.x ?? 0, y: p.y ?? 0, z: p.z ?? 0, depth: p.depth ?? 0, on: p.on ?? 0, px: pin?.at[0] ?? 0, py: pin?.at[1] ?? 0, pz: pin?.at[2] ?? 0,
    tilt: p.tilt ?? 0, turn: p.turn ?? 0, roll: p.roll ?? 0, bend: p.bend ?? 0, side: p.side ?? 0, twist: p.twist ?? 0,
    nf: p.neck?.[0] ?? 0, ns: p.neck?.[1] ?? 0, nt: p.neck?.[2] ?? 0, gaze: p.neck ? 0 : 1, chin: p.chin ?? 0, shrug: p.shrug ?? 0, protract: p.protract ?? 0, lock: p.lock ?? 0,
  }
  const planted = legL.tag === 'foot' || legR.tag === 'foot'
  return {
    shape: p.shape, root: { y, pin: pin?.bone, fixX: p.x !== undefined || !!pin || !planted || p.z !== undefined, fixZ: p.z !== undefined || !!pin || !planted },
    t: TRUNK.map((k) => v[k]), leg: { L: legL, R: legR }, arm: { L: flatArm(p.armL ?? {}), R: flatArm(p.armR ?? {}) },
  }
}

const lerp = (a: number[], b: number[], u: number) => a.map((x, i) => mix(x, b[i], u))
const same = (a: Part, b: Part) => a.tag === b.tag && a.bone === b.bone && !(a as ArmPart).local === !(b as ArmPart).local && !(a as ArmPart).pivot === !(b as ArmPart).pivot
const sameRoot = (a: Flat, b: Flat) => JSON.stringify(a.root) === JSON.stringify(b.root)

type LegGoal = { ankle: V; pole: V; foot: Q; toes: Q }
type ArmGoal = { wrist: V; pole: V; hand: Q | null }

export function makeSolver(rig: Rig, grip = 0) {
  const J = {} as Record<BoneName, V>
  for (const b of rig.bones) J[b] = new V(...rig.joints[b])
  const L1 = J.thighL.distanceTo(J.shinL), L2 = J.shinL.distanceTo(J.footL), LEG = L1 + L2
  const A1 = J.armL.distanceTo(J.foreL), A2 = J.foreL.distanceTo(J.handL)
  const ankleH = J.footL.y - rig.ground
  const ball = J.toesL.clone().sub(J.footL); ball.y = 0.12 - ankleH
  const HAND = Object.fromEntries(SIDES.map((s) => {
    const h = rig.hands[s], f = new V(...h.fingers), t = new V(...h.thumb), n = new V(...h.palm)
    // creux de la main : au milieu du poing fermé, ou sous la paume à plat
    const c = grip > 0 ? f.clone().multiplyScalar(0.86).addScaledVector(n, 0.26) : f.clone().multiplyScalar(0.55).addScaledVector(n, 0.17)
    return [s, { f, t, n, c }]
  })) as Record<Side, { f: V; t: V; n: V; c: V }>
  const MASS: [BoneName, BoneName | null, number][] = [['pelvis', 'waist', .16], ['waist', 'chest', .17], ['chest', 'neck', .167], ['neck', 'head', .02], ['head', null, .061]]
  const LIMBS: [string, string, number, number][] = [['thigh', 'shin', .1, .43], ['shin', 'foot', .0465, .43], ['foot', 'toes', .0145, .5], ['arm', 'fore', .028, .43], ['fore', 'hand', .022, .6]]
  const r2s = { L: J.handL.clone().sub(J.foreL), R: J.handR.clone().sub(J.foreR) }
  const h0s = { L: new V().crossVectors(J.foreL.clone().sub(J.armL), r2s.L), R: new V().crossVectors(J.foreR.clone().sub(J.armR), r2s.R) }
  const hipMid = J.thighL.clone().sub(J.pelvis).setX(0)

  function solve(A: Flat, B: Flat = A, u = 0, load = 0): Frame {
    const T = lerp(A.t, B.t, u), t = Object.fromEntries(TRUNK.map((k, i) => [k, T[i]])) as Record<TrunkKey, number>
    const o = {} as Bones, grips = {} as Record<Side, V>
    let reach = 0

    // --- orientations du tronc (indépendantes de la position)
    const pq = rot(Y, t.turn).multiply(rot(X, t.tilt)).multiply(rot(Z, t.roll))
    const lean = t.tilt + t.bend
    const look = lean <= 0 ? 0 : lean < 40 ? 0.68 * lean : Math.max(5, 27.2 - (lean - 40) * 0.45)
    const nf = t.nf - t.gaze * look
    const trunk = () => {
      let prev: BoneName = 'pelvis'
      for (const b of ['lumbar', 'waist', 'thorax', 'chest'] as const) {
        o[b] = { p: J[b].clone().sub(J[prev]).applyQuaternion(o[prev].q).add(o[prev].p), q: o[prev].q.clone().multiply(rot(Y, t.twist * (b === 'chest' || b === 'thorax' ? 0.38 : 0.12))).multiply(rot(Z, t.side / 4)).multiply(rot(X, t.bend / 4)) }
        prev = b
      }
      const n = (k: number) => rot(Y, t.nt * k).multiply(rot(Z, t.ns * k)).multiply(rot(X, nf * k))
      o.neck = { p: J.neck.clone().sub(J.chest).applyQuaternion(o.chest.q).add(o.chest.p), q: o.chest.q.clone().multiply(n(0.47)).multiply(rot(X, t.chin * 28)) }
      o.head = { p: J.head.clone().sub(J.neck).applyQuaternion(o.neck.q).add(o.neck.p), q: o.neck.q.clone().multiply(n(0.53)).multiply(rot(X, -t.chin * 28)) }
    }
    const setRoot = (p: V) => { o.pelvis = { q: pq, p: p.clone().sub(hipMid.clone().applyQuaternion(pq)) }; trunk() }
    /** Point du monde ou collé à un os. Pour un membre, x va vers l'extérieur. */
    const place = (bone: BoneName | undefined, x: number, y: number, z: number, m: number) =>
      bone ? new V(m * x, y, z).applyQuaternion(o[bone].q).add(o[bone].p) : new V(m * x, y, z)

    // --- jambes
    const hipOf = (s: Side) => J[`thigh${s}`].clone().sub(J.pelvis).applyQuaternion(pq).add(o.pelvis.p)
    const legGoal = (s: Side, part: Part): LegGoal => {
      const m = SIGN[s], n = part.n
      if (part.leg) { const { ankle, pole, foot, toes } = part.leg; return { ankle: ankle.clone(), pole: pole.clone(), foot: foot.clone(), toes: toes.clone() } }
      if (part.tag === 'free') {
        const [hip, abd, r, bend, pt, spin, inv, up] = n
        const th = pq.clone().multiply(rot(X, -hip)).multiply(rot(Z, m * abd)).multiply(rot(Y, m * r)), sh = th.clone().multiply(rot(X, bend))
        const ankle = hipOf(s).add(new V(0, -L1, 0).applyQuaternion(th)).add(new V(0, -L2, 0).applyQuaternion(sh))
        const foot = sh.multiply(rot(X, pt)).multiply(rot(Y, m * (6 + spin))).multiply(rot(Z, m * inv))
        return { ankle, pole: Z.clone().applyQuaternion(th), foot, toes: foot.clone().multiply(rot(X, -up)) }
      }
      if (part.tag === 'ankle') {
        const ankle = place(part.bone, n[0], n[1], n[2], m)
        return { ankle, pole: new V(m * n[3], n[4], n[5]), foot: null as unknown as Q, toes: null as unknown as Q }
      }
      const [x, h, z, kx, ky, kz, yaw, heel, inv, up, front] = n
      const yq = rot(Y, m * yaw), q = yq.clone().multiply(rot(X, heel)).multiply(rot(Z, m * inv))
      const b = heel >= 0 || front ? ball.clone() : new V(0, -ankleH, -0.45); b.x *= m
      const ankle = new V(m * x, h + ankleH, z).add(b.clone().applyQuaternion(yq)).sub(b.clone().applyQuaternion(q))
      const pole = kx || ky || kz ? new V(m * kx, ky, kz) : Z.clone().applyQuaternion(yq).addScaledVector(Z.clone().applyQuaternion(pq), 0.3)
      return { ankle, pole, foot: q, toes: ((heel > 0 && heel < 90) || front ? yq : q).clone().multiply(rot(X, -up)) }
    }
    const leg = (s: Side) => {
      const a = A.leg[s], b = B.leg[s], h = hipOf(s)
      let g: LegGoal
      if (same(a, b)) g = legGoal(s, { ...a, n: lerp(a.n, b.n, u) })
      else {
        const ga = legGoal(s, a), gb = legGoal(s, b)
        const q = (k: 'foot' | 'toes') => (ga[k] && gb[k] ? ga[k].clone().slerp(gb[k], u) : ga[k] ?? gb[k])
        g = { ankle: ga.ankle.lerp(gb.ankle, u), pole: ga.pole.normalize().lerp(gb.pole.normalize(), u), foot: q('foot'), toes: q('toes') }
      }
      const D = g.ankle.clone().sub(h), full = D.length(), len = Math.min(full, LEG * 0.9995)
      reach = Math.max(reach, full - len); D.normalize()
      const pole = across(g.pole, D).normalize()
      const along = (L1 * L1 - L2 * L2 + len * len) / (2 * len), out = Math.sqrt(Math.max(0, L1 * L1 - along * along))
      const k = h.clone().addScaledVector(D, along).addScaledVector(pole, out), end = h.clone().addScaledVector(D, len)
      const hinge = new V().crossVectors(D, pole).negate()
      const th: BoneName = `thigh${s}`, sh: BoneName = `shin${s}`, ft: BoneName = `foot${s}`, to: BoneName = `toes${s}`
      o[th] = { p: h, q: turn(J[sh].clone().sub(J[th]), X, k.clone().sub(h), hinge) }
      o[sh] = { p: k, q: turn(J[ft].clone().sub(J[sh]), X, end.clone().sub(k), hinge) }
      if (a.tag === 'ankle' || b.tag === 'ankle') {
        // cheville tenue : le pied suit le tibia ; entre un pied posé et une cheville tenue, on passe de l'un à l'autre sans à-coup
        const n = a.tag !== 'ankle' ? b.n : b.tag !== 'ankle' ? a.n : lerp(a.n, b.n, u), w = a.tag === b.tag ? 1 : a.tag === 'ankle' ? 1 - u : u
        const held = o[sh].q.clone().multiply(rot(X, n[6])).multiply(rot(Y, SIGN[s] * n[7])).multiply(rot(Z, SIGN[s] * n[8]))
        g.toes = g.toes ? g.toes.clone().slerp(held, w) : held; g.foot = g.foot ? g.foot.clone().slerp(held, w) : held
      }
      o[ft] = { p: end, q: g.foot }
      o[to] = { p: J[to].clone().sub(J[ft]).applyQuaternion(g.foot).add(end), q: g.toes }
    }

    // --- bras
    const armGoal = (s: Side, part: ArmPart, sh: V, cq: Q, fore: V): ArmGoal => {
      if (part.arm) return { wrist: part.arm.wrist.clone(), pole: part.arm.pole.clone(), hand: part.arm.hand!.clone() }
      const m = SIGN[s], H = HAND[s], n = part.n, aim = (x: number, y: number, z: number) => { const d = new V(m * x, y, z); return part.local ? d.applyQuaternion(cq) : d }, hinge = new V().crossVectors(aim(n[3], n[4], n[5]), fore)
      const wrist = rot(H.t, part.o[6] * -m).multiply(rot(H.n, part.o[7] * -m))
      const hand = (f: V): Q | null => {
        if (part.look === 'rest') return part.o[6] || part.o[7] ? turn(H.f, H.t, f, across(H.t.clone().applyQuaternion(turn(r2s[s], h0s[s], f, hinge)), f)).multiply(wrist) : null
        const d = aim(part.o[0], part.o[1], part.o[2])
        if (part.look === 'thumb') return turn(H.f, H.t, f, d).multiply(wrist)
        const n = aim(part.o[3], part.o[4], part.o[5])
        // poignet mobile : la main part de l'axe de l'avant-bras
        return part.o[6] || part.o[7] ? turn(H.f, H.n, f, n).multiply(wrist) : turn(H.n, H.f, n, d)
      }
      if (part.tag === 'free') {
        const [up, plane, tr, bend] = n
        const hor = new V(m * Math.sin(plane * rad), 0, Math.cos(plane * rad)), q = rot(new V(0, -1, 0).cross(hor).normalize(), up)
        const ad = new V(0, -1, 0).applyQuaternion(q), f = Z.clone().applyQuaternion(q).applyQuaternion(rot(ad, -tr * m))
        const fd = ad.clone().multiplyScalar(Math.cos(bend * rad)).addScaledVector(f, Math.sin(bend * rad)).applyQuaternion(cq)
        const wrist = ad.applyQuaternion(cq).multiplyScalar(A1).addScaledVector(fd, A2).add(sh)
        hinge.crossVectors(f.applyQuaternion(cq).clone().negate(), wrist.clone().sub(sh).normalize())
        return { wrist, pole: f.clone().negate(), hand: hand(fd) }
      }
      const q = hand(fore), c = q ? H.c.clone().applyQuaternion(q) : fore.clone().multiplyScalar(0.9)
      if (part.tag === 'hang' || part.tag === 'reach' || part.tag === 'drop') {
        const free = part.tag === 'drop', dx = m * n[0] - (free ? 0 : c.x + sh.x), dz = free ? n[1] : n[1] - c.z - sh.z, r = (A1 + A2) * 0.996
        return { wrist: new V(sh.x + dx, sh.y + (part.tag === 'reach' ? 1 : -1) * Math.sqrt(Math.max(0, r * r - dx * dx - dz * dz)), sh.z + dz), pole: new V(m * n[2], n[3], n[4]), hand: q }
      }
      return { wrist: place(part.bone, n[0], n[1], n[2], m).sub(part.pivot ? new V() : c), pole: aim(n[3], n[4], n[5]), hand: q }
    }
    const arm = (s: Side) => {
      const m = SIGN[s], a = A.arm[s], b = B.arm[s], H = HAND[s]
      const cl: BoneName = `clav${s}`, up: BoneName = `arm${s}`, fo: BoneName = `fore${s}`, ha: BoneName = `hand${s}`
      const one = same(a, b) && a.look === b.look && (a.flex === undefined) === (b.flex === undefined) ? { ...a, n: lerp(a.n, b.n, u), o: lerp(a.o, b.o, u) } : null
      const r1 = J[fo].clone().sub(J[up]), r2 = J[ha].clone().sub(J[fo]), h0 = new V().crossVectors(r1, r2)
      const cp = J[cl].clone().sub(J.chest).applyQuaternion(o.chest.q).add(o.chest.p)
      let cq = o.chest.q.clone(), sh = J[up].clone().sub(J[cl]).applyQuaternion(cq).add(cp)
      let fore = new V(0, -1, 0).applyQuaternion(cq), g!: ArmGoal
      const bent = a.flex === undefined || b.flex === undefined ? null : mix(a.flex, b.flex, u)
      /** Coude verrouillé : la distance épaule-main est imposée ; l'écart de la main est gardé, sauf si `arc` la fait tourner d'un bloc. */
      const lock = (g: ArmGoal, flex: number, arc: boolean | undefined, sh: V) => {
        const r = Math.sqrt(A1 * A1 + A2 * A2 + 2 * A1 * A2 * Math.cos(flex * rad)), d = g.wrist.clone().sub(sh)
        if (arc) d.setLength(r)
        else { const x = clamp(d.x, -0.98 * r, 0.98 * r); d.multiplyScalar(Math.sqrt(r * r - x * x) / Math.max(1e-6, Math.hypot(d.y, d.z))).setX(x) }
        g.wrist.copy(sh).add(d)
      }
      for (let i = 0; i < 5; i++) {
        const goal = (p: ArmPart) => { const g = armGoal(s, p, sh, o.chest.q, fore); if (bent === null && p.flex !== undefined) lock(g, p.flex, p.arc, sh); return g }
        if (one) g = goal(one)
        else {
          const ga = goal(a), gb = goal(b)
          const rest = turn(r2, h0, fore, new V().crossVectors(across(ga.pole.clone().lerp(gb.pole, u), fore), fore))
          g = { wrist: ga.wrist.lerp(gb.wrist, u), pole: ga.pole.normalize().lerp(gb.pole.normalize(), u), hand: ga.hand || gb.hand ? (ga.hand ?? rest).clone().slerp(gb.hand ?? rest, u) : null }
        }
        if (bent !== null) lock(g, bent, a.arc && b.arc, sh)
        const D = g.wrist.clone().sub(sh), len = Math.min(D.length(), (A1 + A2) * 0.9995); D.normalize()
        const pole = across(g.pole, D).normalize(), along = (A1 * A1 - A2 * A2 + len * len) / (2 * len), out = Math.sqrt(Math.max(0, A1 * A1 - along * along))
        fore = D.clone().multiplyScalar(len - along).addScaledVector(pole, -out).normalize()
        if (i > 2) continue
        // l'omoplate accompagne le bras : vers le haut quand il monte, vers l'avant quand il pousse
        const L = (a.still && b.still ? D.clone().multiplyScalar(along).addScaledVector(pole, out).normalize() : D.clone()).applyQuaternion(o.chest.q.clone().invert()), lift = clamp((Math.acos(clamp(-L.y, -1, 1)) / rad - 50) / 130)
        const front = clamp(L.z) * (1 - lift * 0.6)
        cq = o.chest.q.clone().multiply(rot(Y, -m * (12 * front + t.protract))).multiply(rot(Z, m * (5 * front + 26 * lift + t.shrug)))
        sh = J[up].clone().sub(J[cl]).applyQuaternion(cq).add(cp)
      }
      const D = g.wrist.clone().sub(sh), full = D.length(), len = Math.min(full, (A1 + A2) * 0.9995)
      reach = Math.max(reach, full - len); D.normalize()
      const pole = across(g.pole, D).normalize(), along = (A1 * A1 - A2 * A2 + len * len) / (2 * len), out = Math.sqrt(Math.max(0, A1 * A1 - along * along))
      const e = sh.clone().addScaledVector(D, along).addScaledVector(pole, out), w = sh.clone().addScaledVector(D, len)
      const h1 = new V().crossVectors(pole, D), ad = e.clone().sub(sh), fd = w.clone().sub(e).normalize()
      const fq = turn(r2, h0, fd, h1)
      o[cl] = { p: cp, q: cq }
      o[up] = { p: sh, q: turn(r1, h0, ad, h1) }
      const hq = g.hand ?? fq
      // la torsion du poignet se répartit sur l'avant-bras
      const t0 = across(H.t.clone().applyQuaternion(fq), fd).normalize(), t1 = across(H.t.clone().applyQuaternion(hq), fd).normalize()
      const tw = Math.atan2(new V().crossVectors(t0, t1).dot(fd), t0.dot(t1))
      o[fo] = { p: e, q: new Q().setFromAxisAngle(fd, tw * 0.55).multiply(fq) }
      o[ha] = { p: w, q: hq }
      grips[s] = H.c.clone().applyQuaternion(hq).add(w)
    }

    const com = () => {
      const c = new V(); let w = 0
      const add = (p: V, k: number) => { c.addScaledVector(p, k); w += k }
      for (const [a, b, k] of MASS) add(b ? o[a].p.clone().lerp(o[b].p, .5) : new V(0, .55, .1).applyQuaternion(o.head.q).add(o.head.p), k)
      for (const s of SIDES) for (const [a, b, k, r] of LIMBS) add(o[(a + s) as BoneName].p.clone().lerp(o[(b + s) as BoneName].p, r), k)
      if (load) add(grips.L.clone().lerp(grips.R, .5), load)
      return c.divideScalar(w)
    }
    const limbs = () => {
      reach = 0
      const first: Side = [A, B].some((f) => /L$/.test(f.leg.L.bone ?? '') === false && f.leg.L.bone?.endsWith('R')) ? 'R' : 'L'
      leg(first); leg(first === 'L' ? 'R' : 'L')
      const lead: Side = [A, B].some((f) => f.arm.L.bone && /^(arm|fore|hand).*R$/.test(f.arm.L.bone)) ? 'R' : 'L'
      arm(lead); arm(lead === 'L' ? 'R' : 'L')
    }

    // --- position du corps
    /** Milieu des pieds posés, vers l'avant du pied si le talon se lève. */
    const support = (F: Flat, G: Flat, k: number): V | null => {
      const c = new V(); let w = 0
      for (const s of SIDES) {
        const a = F.leg[s], b = G.leg[s]
        const add = (n: number[], q: number) => {
          if (q <= 0) return
          const f = new V(0, 0, 0.72 + 0.75 * clamp(n[7] / 27, -.6, 1)).applyQuaternion(rot(Y, SIGN[s] * n[6]))
          c.addScaledVector(new V(SIGN[s] * n[0] + f.x, n[1], n[2] + f.z), q); w += q
        }
        if (a.tag === 'foot' && b.tag === 'foot') add(lerp(a.n, b.n, k), 1)
        else { if (a.tag === 'foot') add(a.n, 1 - k); if (b.tag === 'foot') add(b.n, k) }
      }
      return w ? c.divideScalar(w) : null
    }
    const standY = (F: Flat, root: V): number => {
      let top = Infinity, base = Infinity
      for (const s of SIDES) {
        if (F.leg[s].tag !== 'foot') continue
        const g = legGoal(s, F.leg[s]), h = hipOf(s).sub(root)
        const dx = g.ankle.x - root.x - h.x, dz = g.ankle.z - root.z - h.z, r = LEG * mix(0.985, 0.9988, own(F)('lock'))
        top = Math.min(top, g.ankle.y + Math.sqrt(Math.max(0, r * r - dx * dx - dz * dz)) - h.y)
        base = Math.min(base, F.leg[s].n[1])
      }
      return mix(top, base + ankleH + 3.75, own(F)('depth'))
    }
    // Deux poses réglées de la même façon s'interpolent ; sinon chacune garde ses propres valeurs, et ce sont les positions qui se mélangent.
    const alikeRoot = sameRoot(A, B)
    const own = (F: Flat) => (k: TrunkKey) => (alikeRoot ? t[k] : F.t[TRUNK.indexOf(k)])
    const rootOf = (F: Flat): V => {
      const r = own(F), p = new V(r('x'), r('y'), r('z'))
      if (F.root.y === 'pin') {
        setRoot(new V())
        const b = F.root.pin!
        if (/shin|foot|toes/.test(b)) leg(b.at(-1) as Side); else if (/arm|fore|hand|clav/.test(b)) arm(b.at(-1) as Side)
        return new V(r('px'), r('py'), r('pz')).sub(o[b].p)
      }
      if (F.root.y === 'on') {
        p.y = 0; setRoot(p); let low = Infinity
        const seen: BoneName[] = ['pelvis', 'lumbar', 'waist', 'thorax', 'chest', 'neck', 'head']
        for (const s of SIDES) if (F.leg[s].tag === 'free') { leg(s); seen.push(`thigh${s}`) }
        for (const b of seen) for (const v of rig.skin[b]) low = Math.min(low, v.clone().sub(J[b]).applyQuaternion(o[b].q).y + o[b].p.y)
        p.y = r('on') - low - 0.08
      }
      return p
    }
    const place2 = (F: Flat): V => {
      const p = rootOf(F), goal = support(A, B, u)
      const free = (!F.root.fixZ || !F.root.fixX) && goal
      if (free) { if (!F.root.fixZ) p.z = goal.z - 0.8 * own(F)('depth') - 0.7; if (!F.root.fixX) p.x = goal.x }
      for (let i = 0; i < (free ? 9 : 1); i++) {
        if (F.root.y === 'stand') { setRoot(p); p.y = standY({ ...F, leg: mixedLegs() }, p) }
        if (!free) break
        setRoot(p); limbs()
        const c = com()
        if (!F.root.fixZ) p.z += (goal.z - c.z) * 1.15
        if (!F.root.fixX) p.x += (goal.x - c.x) * 1.15
      }
      return p
    }
    const mixedLegs = (): Record<Side, Part> => {
      const pick = (s: Side): Part => (same(A.leg[s], B.leg[s]) ? { ...A.leg[s], n: lerp(A.leg[s].n, B.leg[s].n, u) } : u < 0.5 ? A.leg[s] : B.leg[s])
      return { L: pick('L'), R: pick('R') }
    }
    const root = place2(A)
    if (!alikeRoot && u > 0) root.lerp(place2(B), u)
    setRoot(root); limbs()
    return { bones: o, grips, reach, com: com(), support: support(A, B, u), trunk: T }
  }
  /** Moyenne de plusieurs images : appuis, mains et tronc sont moyennés dans le monde, puis les membres sont résolus à nouveau, à longueur constante. */
  const goals = (shots: readonly { w: number; f: Frame }[], pos: (f: (x: Frame) => V) => V, rotn: (f: (x: Frame) => Q) => Q, load: number): Frame => {
    const hip = pos((f) => f.bones.thighL.p.clone().lerp(f.bones.thighR.p, 0.5)), t = TRUNK.map((_, i) => shots.reduce((n, s) => n + s.w * s.f.trunk![i], 0))
    const put = (k: TrunkKey, v: number) => { t[TRUNK.indexOf(k)] = v }
    put('x', hip.x); put('y', hip.y); put('z', hip.z); put('depth', 0); put('lock', 0)
    const leg = (s: Side): Part => ({ tag: 'fixed', n: [], leg: { ankle: pos((f) => f.bones[`foot${s}`].p), foot: rotn((f) => f.bones[`foot${s}`].q), toes: rotn((f) => f.bones[`toes${s}`].q), pole: pos((f) => { const a = f.bones[`thigh${s}`], D = f.bones[`foot${s}`].p.clone().sub(a.p).normalize(); return new V().crossVectors(D, X.clone().applyQuaternion(a.q)).normalize() }) } })
    const arm = (s: Side): ArmPart => {
      const hand = rotn((f) => f.bones[`hand${s}`].q), axis = h0s[s].clone().normalize()
      return { tag: 'fixed', n: [], o: [], look: 'rest', arm: { hand, wrist: pos((f) => f.grips[s]).sub(HAND[s].c.clone().applyQuaternion(hand)), pole: pos((f) => { const a = f.bones[`arm${s}`], D = f.bones[`hand${s}`].p.clone().sub(a.p).normalize(); return new V().crossVectors(D, axis.clone().applyQuaternion(a.q)).normalize() }) } }
    }
    const f = solve({ root: { y: 'abs', fixX: true, fixZ: true }, t, leg: { L: leg('L'), R: leg('R') }, arm: { L: arm('L'), R: arm('R') } }, undefined, 0, load)
    const feet = shots.filter((s) => s.f.support), w = feet.reduce((n, s) => n + s.w, 0)
    return { ...f, reach: Math.max(...shots.map((s) => s.f.reach)), support: w ? mean(feet.map((s) => ({ w: s.w / w, v: s.f.support! }))) : null }
  }
  return Object.assign(solve, { goals })
}
export type Solver = ReturnType<typeof makeSolver>

// ---------- Déroulé
/** `slope` : vitesse de chaque réglage à cette pose, si le trajet qui y mène ou qui en part traverse une pose sans s'arrêter. `glide` : le trajet vers cette pose est de ceux-là. `round` : demi-durée du virage arrondi autour de cette pose, en secondes. */
type Key = { travel: number; flat: Flat; at: number; hold: number; ease: Ease; effort: number; glide?: boolean; slope?: Flat; round?: number }
export type Timeline = { duration: number; keys: Key[]; keyTime: number; flow: boolean }
type Rhythm = Pick<Timeline, 'duration' | 'flow'> & { keys: Omit<Key, 'flat' | 'slope'>[] }

/** Cherche l'inclinaison du bassin qui met les mains, bras tendus, à la hauteur demandée. */
function fitBar(solve: Solver, p: Pose, load: number): Pose {
  if (p.bar === undefined) return p
  const f = (tilt: number) => { const g = solve(flatten({ ...p, tilt }), undefined, 0, load).grips; return (g.L.y + g.R.y) / 2 - p.bar! }
  let a = p.tilt ?? 0, b = a + 10, fa = f(a), fb = f(b)
  for (let i = 0; i < 12 && Math.abs(fb) > 0.005; i++) { const c = clamp(b - (fb * (b - a)) / (fb - fa || 1e-6), -10, 110); a = b; fa = fb; b = c; fb = f(b) }
  return { ...p, tilt: b }
}

export function timeline(ex: Exercise, solve: Solver): Timeline {
  const load = ex.load ?? 0
  const make = (s?: Step) => flatten(fitBar(solve, complete(ex.start, s?.to), load))
  const first = make(), keys: Key[] = [{ travel: 0, flat: first, at: 0, hold: ex.rest ?? 0, ease: 'smooth', effort: 0.12 }]
  let t = ex.rest ?? 0
  for (const s of ex.steps) {
    t += s.in
    keys.push({ travel: s.travel ?? 0, flat: s.to ? make(s) : first, at: t, hold: s.hold ?? 0, ease: s.ease ?? 'smooth', effort: s.effort ?? (s.to ? 1 : 0.12) })
    t += s.hold ?? 0
  }
  if (ex.steps.some((s) => s.via)) glide(keys, ex.steps, solve, load)
  let best = keys[1] ?? keys[0]
  for (const k of keys) if (k.effort > best.effort) best = k
  return { duration: t, keys, keyTime: best.at + best.hold / 2, flow: !!ex.flow }
}

// ---------- Pose traversée : la vitesse reste continue
const mapFlat = (F: Flat[], f: (...x: number[]) => number): Flat => {
  const c = (g: (x: Flat) => number[]) => { const rows = F.map(g); return rows[0].map((_, i) => f(...rows.map((r) => r[i]))) }
  const [B] = F
  const leg = (s: Side): Part => ({ ...B.leg[s], n: c((x) => x.leg[s].n) })
  const arm = (s: Side): ArmPart => ({ ...B.arm[s], n: c((x) => x.arm[s].n), o: c((x) => x.arm[s].o) })
  return { root: B.root, t: c((x) => x.t), leg: { L: leg('L'), R: leg('R') }, arm: { L: arm('L'), R: arm('R') } }
}
/** Une hauteur de hanches calculée (jambes d'appui) devient un nombre, pour s'interpoler avec celle des poses voisines. */
function fixRoot(f: Flat, solve: Solver, load: number): Flat {
  if (f.root.y !== 'stand') return f
  const b = solve(f, undefined, 0, load).bones, hip = b.thighL.p.clone().lerp(b.thighR.p, 0.5), t = [...f.t]
  t[TRUNK.indexOf('x')] = hip.x; t[TRUNK.indexOf('y')] = hip.y; t[TRUNK.indexOf('z')] = hip.z
  t[TRUNK.indexOf('depth')] = t[TRUNK.indexOf('lock')] = 0
  return { ...f, root: { y: 'abs', fixX: true, fixZ: true }, t }
}
/** Donne à chaque pose traversée une vitesse commune aux deux trajets. Un réglage déjà arrivé (pied posé) garde une vitesse nulle : il ne dépasse pas sa place. */
function glide(keys: Key[], steps: readonly Step[], solve: Solver, load: number): void {
  const seen = new Map<Flat, Flat>(), fix = (f: Flat) => { if (!seen.has(f)) seen.set(f, fixRoot(f, solve, load)); return seen.get(f)! }
  const all = keys.map((k) => fix(k.flat)), via = keys.map((_, i) => i).slice(1, -1).filter((i) => steps[i - 1].via)
  // poses décrites autrement (appuis ou mains qui changent de mode) : chaque trajet garde son calcul, et c'est le virage qui s'arrondit
  if (via.some((i) => !alike([all[i], all[i - 1], all[i + 1]]))) {
    for (const i of via) keys[i].round = 0.5 * Math.min(keys[i].at - keys[i - 1].at - keys[i - 1].hold, keys[i + 1].at - keys[i].at - keys[i].hold)
    return
  }
  for (let i = 1; i < keys.length - 1; i++) {
    if (!steps[i - 1].via) continue
    const F = [all[i], all[i - 1], all[i + 1]]
    const h0 = keys[i].at - keys[i - 1].at - keys[i - 1].hold, h1 = keys[i + 1].at - keys[i].at - keys[i].hold
    keys[i].slope = mapFlat(F, (b, a, c) => { const d0 = (b - a) / h0, d1 = (c - b) / h1; return d0 * d1 <= 0 ? 0 : (3 * (h0 + h1) * d0 * d1) / ((2 * h1 + h0) * d1 + (h1 + 2 * h0) * d0) })
    for (const j of [i - 1, i, i + 1]) keys[j].flat = all[j]
    keys[i].glide = keys[i + 1].glide = true
  }
  // la pose de départ sert aussi de fin de boucle : une seule version des deux
  if (keys.some((k) => k.glide)) keys.forEach((k, i) => { k.flat = all[i] })
}
const cubic = (a: number, b: number, c: number, d: number, u: number) => b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)))
const curve = (F: Flat[], u: number): Flat => {
  const c = (f: (x: Flat) => number[]) => { const [a, b, d, e] = F.map(f); return b.map((_, i) => cubic(a[i], b[i], d[i], e[i], u)) }
  const [, B] = F
  const leg = (s: Side): Part => ({ ...B.leg[s], n: c((x) => x.leg[s].n) })
  const arm = (s: Side): ArmPart => ({ ...B.arm[s], n: c((x) => x.arm[s].n), o: c((x) => x.arm[s].o) })
  return { root: B.root, t: c((x) => x.t), leg: { L: leg('L'), R: leg('R') }, arm: { L: arm('L'), R: arm('R') } }
}
const alike = (F: Flat[]) => F.every((f) => sameRoot(f, F[0]) && SIDES.every((s) => same(f.leg[s], F[0].leg[s]) && same(f.arm[s], F[0].arm[s]) && f.arm[s].look === F[0].arm[s].look && f.arm[s].flex === F[0].arm[s].flex))

export type Moment = { i: number; u: number; effort: number; push: number; t?: number }
/** Instant du cycle -> pose précédente `i` et avancement `u` vers la suivante. */
export function momentAt(tl: Rhythm, time: number): Moment {
  const t = ((time % tl.duration) + tl.duration) % tl.duration, K = tl.keys
  let i = 0
  while (i < K.length - 1 && t >= K[i + 1].at) i++
  const k = K[i], n = K[i + 1]
  if (!n || t <= k.at + k.hold) return { i, u: 0, effort: k.effort, push: 0, t }
  const x = clamp((t - k.at - k.hold) / (n.at - k.at - k.hold)), u = tl.flow || n.glide ? x : EASES[n.ease](x)
  return { i, u, effort: mix(k.effort, n.effort, n.glide ? EASES.smooth(x) : u), push: n.effort < k.effort ? Math.sin(Math.PI * Math.sqrt(x)) * (k.effort - n.effort) : 0, t }
}

// ---------- Virage arrondi : autour d'une pose traversée, le corps suit la moyenne de son trajet juste avant et juste après
const GAUSS = [[-0.7745966692, 5 / 9], [0, 8 / 9], [0.7745966692, 5 / 9]] as const
const mean = (l: { w: number; v: V }[]) => l.reduce((a, { w, v }) => a.addScaledVector(v, w), new V())
const meanQ = (l: { w: number; q: Q }[]) => { const [{ q: r }] = l, c = [0, 0, 0, 0]; for (const { w, q } of l) { const k = q.dot(r) < 0 ? -w : w; c[0] += k * q.x; c[1] += k * q.y; c[2] += k * q.z; c[3] += k * q.w } return new Q(...(c as [number, number, number, number])).normalize() }
function rounded(tl: Timeline, solve: Solver, k: Key, t: number, load: number): Frame {
  const D = k.round!, x = (t - k.at) / D, w = 0.92 * D * (1 - x * x) ** 2, cut = clamp((k.at - t) / w, -1, 1)
  const shots: { w: number; f: Frame }[] = []
  // la moyenne est calculée séparément de part et d'autre de la pose : aucun palier au passage
  for (const [a, b] of [[-1, cut], [cut, 1]]) {
    if (b - a < 1e-4) continue
    for (const [g, q] of GAUSS) { const s = (a + b) / 2 + ((b - a) / 2) * g; shots.push({ w: ((b - a) / 2) * q * 0.9375 * (1 - s * s) ** 2, f: direct(tl, solve, momentAt(tl, t + s * w), load) }) }
  }
  const sum = shots.reduce((n, s) => n + s.w, 0); for (const s of shots) s.w /= sum
  const pos = (f: (x: Frame) => V) => mean(shots.map((s) => ({ w: s.w, v: f(s.f) }))), rotn = (f: (x: Frame) => Q) => meanQ(shots.map((s) => ({ w: s.w, q: f(s.f) })))
  return solve.goals(shots, pos, rotn, load)
}
export function frameAt(tl: Timeline, solve: Solver, m: Moment, load = 0): Frame {
  if (m.t !== undefined) for (const k of [tl.keys[m.i], tl.keys[m.i + 1]]) if (k?.round && Math.abs(m.t - k.at) < k.round * 0.999) return rounded(tl, solve, k, m.t, load)
  return direct(tl, solve, m, load)
}
function direct(tl: Timeline, solve: Solver, m: Moment, load: number): Frame {
  const K = tl.keys, a = K[m.i].flat, b = (K[m.i + 1] ?? K[m.i]).flat
  if (tl.flow && K.length > 2) {
    const last = K.length - 1, F = [K[m.i ? m.i - 1 : last - 1].flat, a, b, K[m.i + 2 > last ? (m.i + 2 - last) : m.i + 2].flat]
    if (alike(F)) return solve(curve(F, m.u), undefined, 0, load)
  }
  if (K[m.i + 1]?.glide && m.u > 0) {
    const k = K[m.i], n = K[m.i + 1], h = n.at - k.at - k.hold, u = m.u, v = 1 - u, none = mapFlat([a], () => 0)
    const f = mapFlat([a, b, k.slope ?? none, n.slope ?? none], (p, q, d, e) => p * v * v * (1 + 2 * u) + q * u * u * (3 - 2 * u) + h * u * v * (v * d - u * e))
    for (const s of SIDES) {
      const p = a.leg[s], q = b.leg[s], d = p.tag === 'foot' ? Math.hypot(p.n[0] - q.n[0], q.n[2] - p.n[2]) : 0
      if (d >= 0.8) f.leg[s].n[1] += Math.sin(Math.PI * u) ** 2 * Math.min(1.3, 0.22 * d)
    }
    return solve(f, undefined, 0, load)
  }
  return solve(step(a, b, m.u, (K[m.i + 1] ?? K[m.i]).travel), step(b, a, 1 - m.u, -(K[m.i + 1] ?? K[m.i]).travel), m.u, load)
}
/** Distance parcourue depuis le début de la boucle. */
export function travelled(tl: Rhythm, m: Moment, total: number, time: number): number {
  if (tl.flow) return (total * time) / tl.duration
  let d = m.u * (tl.keys[m.i + 1]?.travel ?? 0)
  for (let i = 1; i <= m.i; i++) d += tl.keys[i].travel
  return d
}
/** Un pied qui change de place se soulève au lieu de glisser. */
function step(a: Flat, b: Flat, u: number, travel: number): Flat {
  if (u <= 0 || u >= 1) return a
  let out = a
  for (const s of SIDES) {
    const p = a.leg[s], q = b.leg[s]
    if (p.tag !== 'foot' || q.tag !== 'foot') continue
    const d = Math.hypot(p.n[0] - q.n[0], q.n[2] - p.n[2] + travel)
    if (d < 0.8) continue
    const n = [...p.n]; n[1] += Math.sin(Math.PI * u) * Math.min(1.3, 0.22 * d)
    out = { ...out, leg: { ...out.leg, [s]: { ...p, n } } }
  }
  return out
}
