// Briques pour écrire un exercice en quelques lignes : postures de départ, rythmes et matériel.
import { CLEAN_GRIP, FRONT_RACK, RACK_OFF } from './frontRack'
import type { Arm, Exercise, Leg, P3, Pose, Shape, Step } from './types'

export const exercise = (e: Exercise): Exercise => e

// ---------- Rythmes. `move` règle la durée des trajets, `hold` celle de l'arrêt.
type Tempo = { rest?: number; go?: number; hold?: number; back?: number }
/** Descente contrôlée, arrêt, remontée : le rythme du squat. */
export const rep = (to: Pose, t: Tempo = {}): Pick<Exercise, 'rest' | 'steps'> => ({ rest: t.rest ?? 1.3, steps: [{ to, in: t.go ?? 2.4, hold: t.hold ?? 0.9 }, { in: t.back ?? 1.6 }] })
/** L'effort d'abord, retour contrôlé : tirages, curls, développés debout. */
export const lift = (to: Pose, t: Tempo = {}) => rep(to, { rest: 0.9, go: 1.5, hold: 0.8, back: 2.2, ...t })
/** Entrée lente et position tenue : étirements, gainages, contractions. */
export const hold = (to: Pose, t: Tempo = {}) => rep(to, { rest: 0.7, go: 1.8, hold: 3, back: 1.6, ...t })
/** Un côté puis l'autre, en repassant par la pose de départ. */
export const sides = (to: Pose, t: Tempo = {}): Pick<Exercise, 'rest' | 'steps'> => {
  const go = t.go ?? 1.5, stay = t.hold ?? 0.7, back = t.back ?? 1.5
  return { rest: t.rest ?? 0.6, steps: [{ to, in: go, hold: stay }, { in: back, hold: t.rest ?? 0.6 }, { to: mirror(to), in: go, hold: stay }, { in: back }] }
}
/** Passe par une pose intermédiaire à l'aller et au retour : le pied se place, puis le corps descend. */
export const through = (via: Pose, to: Pose, t: Tempo = {}): Pick<Exercise, 'rest' | 'steps'> => {
  const go = (t.go ?? 1.9) / 2, back = (t.back ?? 1.6) / 2
  return { rest: t.rest ?? 0.7, steps: [{ to: via, in: go, ease: 'push', effort: 0.4, via: true }, { to, in: go, hold: t.hold ?? 0.5, ease: 'land' }, { to: via, in: back, ease: 'push', effort: 0.6, via: true }, { in: back, ease: 'land' }] }
}
/** Trajet des mains donné point par point (de la pose de départ jusqu'à `to`, puis en sens inverse), à allure douce : chaque point est traversé au moment qui correspond à sa hauteur. */
export const track = (from: number, points: readonly Arm[], t: Tempo = {}): Pick<Exercise, 'rest' | 'steps'> => {
  const y = (a: Arm) => (a.hand as P3)[1], end = y(points[points.length - 1]), when = [0, ...points.map((a) => Math.acos(1 - 2 * Math.min(1, (from - y(a)) / (from - end))) / Math.PI)]
  const go = t.go ?? 2, back = t.back ?? 1.4, n = points.length
  return { rest: t.rest ?? 1.3, steps: [
    ...points.map((arms, i): Step => ({ to: { arms }, in: go * (when[i + 1] - when[i]), via: i < n - 1, hold: i < n - 1 ? 0 : t.hold ?? 0.5, effort: 0.3 + 0.7 * when[i + 1] })),
    ...points.slice(0, -1).map((_, i): Step => ({ to: { arms: points[n - 2 - i] }, in: back * (when[n - i] - when[n - 1 - i]), via: true, effort: 0.3 + 0.7 * when[n - 1 - i] })),
    { in: back * when[1] },
  ] }
}
/** Haltère vertical tenu à deux mains contre la poitrine : paumes contre les côtés du disque du haut, doigts repliés sur son dessus, avant-bras sous la charge. À étaler dans la pose de départ. */
export const GOBLET: Pick<Pose, 'arms' | 'shape'> = { arms: { hand: ['chest', 0.74, 0.9, 2.8], elbow: [0.2, -1, 0.3], fingers: [-0.1, 1, 0.1], palm: [-1, -0.1, 0] }, shape: { flat: 0, fist: 0.72 } }
/** Aller et retour continus entre deux positions, sans repasser par la pose de départ. */
export const sway = (a: Pose, b: Pose, t = 1.5, stay = 0.4): Pick<Exercise, 'rest' | 'steps'> => ({ rest: 0.3, steps: [{ to: a, in: t * 0.7, hold: stay }, { to: b, in: t * 1.3, hold: stay }, { in: t * 0.7 }] })
/** Mouvement continu : la première pose est la pose de départ, puis on revient à elle. */
export const loop = (poses: readonly Pose[], seconds: number): Pick<Exercise, 'flow' | 'rest' | 'steps'> => {
  const dt = seconds / (poses.length + 1)
  return { flow: true, rest: 0, steps: [...poses.map((to): Step => ({ to, in: dt, effort: 0.8 })), { in: dt, effort: 0.8 }] }
}
/** Un cercle : `f(cosinus, sinus)` décrit la pose à chaque angle. */
export const circle = (f: (c: number, s: number) => Pose, seconds = 4, n = 8) =>
  loop(Array.from({ length: n - 1 }, (_, i) => f(Math.cos(((i + 1) / n) * 2 * Math.PI), Math.sin(((i + 1) / n) * 2 * Math.PI))), seconds)

/** La même pose, gauche et droite échangées. */
export function mirror(p: Pose): Pose {
  const { armL, armR, legL, legR, ...r } = p, out: Pose = { ...r }
  for (const k of ['x', 'turn', 'roll', 'side', 'twist'] as const) if (r[k] !== undefined) out[k] = -r[k]
  if (r.neck) out.neck = [r.neck[0], -r.neck[1], -r.neck[2]]
  const swap = <T extends Arm | Leg>(l: T): T => {
    const c = { ...l } as Record<string, unknown>
    for (const k of ['hand', 'ankle']) { const a = c[k] as [string, ...number[]] | undefined; if (a && typeof a[0] === 'string') c[k] = [/[LR]$/.test(a[0]) ? a[0].slice(0, -1) + (a[0].endsWith('L') ? 'R' : 'L') : a[0], ...a.slice(1)] }
    return c as T
  }
  if (armR) out.armL = swap(armR); if (armL) out.armR = swap(armL)
  if (legR) out.legL = swap(legR); if (legL) out.legR = swap(legL)
  if (p.pin && typeof p.pin[0] === 'string') { const [b, x, y, z] = p.pin as [string, number, number, number]; out.pin = [(/[LR]$/.test(b) ? b.slice(0, -1) + (b.endsWith('L') ? 'R' : 'L') : b) as 'pelvis', -x, y, z] }
  return out
}

// ---------- Postures de départ
export const RELAX: Arm = { up: 8, plane: 70, bend: 14 }
export const ON_HIPS: Arm = { hand: ['pelvis', 1.9, 1.35, 0.4], elbow: [1, 0, -0.55], fingers: [-0.6, -0.1, 1], palm: [-1, 0, -0.5] }
export const FORWARD: Arm = { up: 88, plane: 2, turn: -45, bend: 6 }
/** Rotation d'épaule coude au corps : le bras ne bouge pas, l'avant-bras tourne. `turn` : 0 droit devant, > 0 vers l'extérieur. */
export const elbowIn = (turn: number, up = 4): Arm => ({ up, plane: 90, turn, bend: 90, thumb: 'up', still: true })
/** Bras croisés, mains à plat sur la poitrine. `tilt` : inclinaison du buste, pour que coudes et mains la suivent. */
export const crossed = (tilt = 0): Arm => {
  const c = Math.cos((tilt * Math.PI) / 180), s = Math.sin((tilt * Math.PI) / 180), to = ([x, y, z]: P3): P3 => [x, y * c - z * s, y * s + z * c]
  return { hand: ['chest', -0.95, 0.35, 1.95], elbow: to([0.7, -1, 0.6]), fingers: to([-1, 0.5, 0]), palm: to([-0.15, 0, -1]) }
}
export const CROSSED = crossed()
export const BEHIND_HEAD: Arm = { hand: ['head', 0.55, 0.55, -0.75], elbow: [1, 0.25, 0.1] }
export const STAND: Pose = { legs: { foot: [1.3, 0], yaw: 8 }, arms: RELAX }
export const SPLIT: Pose = { z: 0, legL: { foot: [1, 3.4], yaw: 3 }, legR: { foot: [1, -4], yaw: 0, heel: 42 }, arms: RELAX }
/** Assis, hanches à `h` + 1. */
export const sit = (h = 4.6): Pose => ({ y: h + 0.95, z: 0, tilt: -3, legs: { foot: [1.3, 4.1], yaw: 6 }, arms: { hand: ['thighL', 0, -3, 1], palm: 'down', fingers: [-0.2, -0.1, 1] } })
export const SEAT = 4.6
export const SITTING: Pose = { y: 5.55, z: 0, tilt: -2, legs: { foot: [1.3, 4.1], yaw: 6 }, arms: { up: 28, plane: 12, bend: 52, turn: -20 } }
/** Sur le dos, tête vers l'arrière. */
export const SUPINE: Pose = { on: 0, tilt: -90, neck: [4, 0, 0], arms: { up: 22, plane: 90, bend: 6, palm: 'down', fingers: [0.35, 0, 1] }, legs: { hip: 0, bend: 3, point: 25 } }
export const SUPINE_BENT: Pose = { ...SUPINE, z: 0, legs: { foot: [1.2, 3.9], yaw: 4 } }
/** Sur le ventre, tête vers l'avant. */
export const PRONE: Pose = { on: 0, tilt: 90, neck: [0, 0, 0], legs: { hip: 0, bend: 0, point: 72 }, arms: { hand: [1.1, 0.12, 7.6], elbow: [1, 0, 0.2], palm: 'down', fingers: [-0.9, 0, 0.5] } }
const FLOOR: Pick<Arm, 'palm' | 'fingers'> = { palm: 'down', fingers: 'fwd' }
export const floor = (x: number, z: number, elbow: P3 = [0.35, 0, -1]): Arm => ({ hand: [x, 0.02, z], elbow, ...FLOOR })
/** À quatre pattes. */
export const QUAD: Pose = { pin: ['shinL', 1.1, 0.55, 0], tilt: 84, legs: { hip: 84, abd: 0, rot: 0, bend: 90, point: 78 }, arms: floor(1.9, 4.9) }
/** Planche, bras tendus. */
export const PLANK: Pose = { y: 4.2, z: 0.5, tilt: 73, neck: [-6, 0, 0], legs: { foot: [0.9, -9.1], yaw: 0, heel: 68 }, arms: floor(2.1, 5) }
/** À genoux, buste droit. */
export const KNEEL: Pose = { pin: ['shinL', 1.1, 0.55, 0], tilt: 0, legs: { hip: 0, abd: 0, rot: 0, bend: 90, point: 78 }, arms: RELAX }
/** Un genou au sol (droit), l'autre pied devant. */
export const HALF_KNEEL: Pose = { pin: ['shinR', -1.1, 0.55, 0], tilt: 0, legR: { hip: 0, abd: 0, rot: 0, bend: 90, point: 78 }, legL: { foot: [1.1, 4.2], yaw: 0 }, arms: RELAX }
/** Sur le côté droit, tête à gauche de l'image. */
export const SIDE_LYING: Pose = { on: 0, roll: 90, neck: [0, 14, 0], legL: { hip: 0, abd: -4, bend: 4 }, legR: { hip: 0, abd: 4, bend: 4 }, armR: { up: 165, plane: 30, bend: 100, turn: 0 }, armL: { up: 30, plane: 20, bend: 70 } }

// ---------- Prises de barre. Les points sont collés au thorax : la barre suit le dos.
export const SQUAT: Pose = { tilt: 2, legs: { foot: [1.8, 0], yaw: 18 }, arms: RELAX }
const TRAPS: P3 = [0, 1.4, -0.34], DELTS: P3 = [0, 1.8, 1.47]
export const BAR_BACK: Arm = { hand: ['chest', 4, TRAPS[1], TRAPS[2]], elbow: [0.7, -1, -0.6], thumb: 'in', local: true }
/** Barre sur l'avant des épaules : barre à la base des doigts, coudes hauts, devant les épaules et parallèles. */
export const BAR_FRONT: Arm = { hand: ['chest', 3.5, DELTS[1], DELTS[2]], elbow: [-0.8, -0.56, 0.7], fingers: [-0.6, -0.5, -0.98], palm: [0, 0.89, -0.45], local: true }
/** Départ d'un développé : barre posée sur les clavicules, coudes sous elle et un peu en avant. */
export const BAR_PRESS: Arm = { hand: ['chest', 2.8, DELTS[1], DELTS[2]], elbow: [0.05, -1, 0.5], fingers: [-0.3, 0.2, -0.95], palm: [0, 0.95, 0.2], local: true }
/** Développé : la barre passe devant le visage, à l'aller comme au retour. */
export const PAST_FACE: Arm = { hand: ['chest', 2.8, 3.6, 2.85], elbow: [0.3, -1, 0.3], thumb: 'in' }
/** Développé debout à la barre : elle reste sur une seule verticale, à `PRESS_Z` ; c'est la tête et le buste qui s'effacent. */
const PRESS_Z = 1.05
export const pressBar = (y: number, elbow: P3 = [0, -1, 0.5]): Arm => ({ hand: [2.8, y, PRESS_Z], elbow, thumb: 'in' })
export const OVERHEAD_START: Pose = { y: 9.32, z: 0, tilt: 0, neck: [-18, 0, 0], legs: { foot: [1.5, 0], yaw: 8 }, arms: { ...BAR_PRESS, hand: [2.8, 14.67, PRESS_Z] } }
export const OVERHEAD_FACE: Pose = { y: 9.32, z: 0.1, tilt: -7, neck: [-32, 0, 0], arms: pressBar(16.2) }
export const OVERHEAD_TOP: Pose = { y: 9.32, z: 0.15, tilt: 3, neck: [0, 0, 0], arms: pressBar(20.05) }
/** Bras tendus le long du corps, charges sur les côtés. */
export const AT_SIDES: Arm = { hang: [0.75], thumb: 'fwd' }
export const barOnBack = (o: Parameters<typeof barbell>[1] = {}) => barbell(['chest', 0, 0, 0], { offset: TRAPS, ...o })
export const barInFront = (o: Parameters<typeof barbell>[1] = {}) => barbell(['chest', 0, 0, 0], { offset: DELTS, ...o })

// ---------- Matériel
const disc = (at: Shape['at'], x: number, r: number, w: number, extra: Partial<Shape> = {}): Shape => ({ shape: 'cylinder', size: [r, w], at, offset: [x, 0, 0], material: 'dark', ...extra })
/** Barre chargée. Par défaut dans les mains. */
export function barbell(at: Shape['at'] = 'hands', { plate = 2.25, length = 18.5, offset = [0, 0, 0] as P3 } = {}): Shape[] {
  const [, y, z] = offset, half = length / 2, on = { offset: [0, y, z] as P3 }
  const side = (m: number): Shape[] => plate ? [
    disc(at, m * (half - 1.95), plate, 0.42, { offset: [m * (half - 1.95), y, z] }),
    disc(at, m * (half - 2.17), plate * 0.42, 0.06, { offset: [m * (half - 2.19), y, z], material: 'accent' }),
    disc(at, m * (half - 1), 0.25, 2, { offset: [m * (half - 1), y, z], material: 'steel' }),
  ] : [disc(at, m * (half - 0.8), 0.25, 1.6, { offset: [m * (half - 0.8), y, z], material: 'steel' })]
  return [{ shape: 'cylinder', size: [0.14, length], at, material: 'steel', ...on }, ...side(1), ...side(-1)]
}
export type Hand = 'handL' | 'handR'
export const BOTH: Hand[] = ['handL', 'handR']
export const dumbbells = (hands: Hand[] = BOTH, r = 0.62): Shape[] => hands.flatMap((at) => [
  { shape: 'cylinder', size: [0.15, 1.5], at, material: 'steel' } as Shape,
  ...[-1, 1].map((m) => disc(at, m * 0.98, r, 0.62)),
])
/** Un seul haltère tenu à deux mains, à la verticale. */
export const upright = (offset: P3 = [0, 0, 0], r = 0.7): Shape[] => [
  { shape: 'cylinder', size: [0.16, 1.5], at: 'hands', rotate: [0, 0, 90], offset, material: 'steel' },
  ...[-1, 1].map((m) => disc('hands', 0, r, 0.65, { offset: [offset[0], offset[1] + m * 1, offset[2]], rotate: [0, 0, 90] })),
]
/** Kettlebell en position rack : main devant la clavicule, boule posée sur le dos de l'avant-bras. */
export const KB_RACK: Arm = { hand: ['chest', 0.75, 1.6, 3], elbow: [0.2, -1, 0.4], thumb: [1.5, 0, -1], local: true }
export const KB_SWING = 132
export const kettlebells = (hands: ('hands' | Hand)[] = BOTH, r = 0.95, extra: Partial<Shape> = {}): Shape[] => hands.map((at) => ({ shape: 'kettlebell', size: [r], at, material: 'dark', ...extra }))
export const ball = (r = 1.3, at: Shape['at'] = 'hands', offset: P3 = [0, 0, 0]): Shape[] => [{ shape: 'sphere', size: [r], at, offset, material: 'dark' }]
export const block = (w: number, h: number, d: number, x: number, z: number, y = 0, material: Shape['material'] = 'pad', rotate?: P3): Shape => ({ shape: 'box', size: [w, h, d], at: [x, y + h / 2, z], material, rotate })
/** Plaque pour un pied posé en `foot`, `h`, `heel` : sa surface est collée à la semelle, quelle que soit l'inclinaison. */
export const footPlate = ({ foot = [0, 0], h = 0, heel = 0 }: Leg, w = 5, d = 3.2, x = 0, material: Shape['material'] = 'dark'): Shape => {
  const a = (heel * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), on = 1, under = 0.2
  // talon levé vers l'arrière ou pointe levée : le pied tourne autour du talon posé
  return { shape: 'box', size: [w, 0.35, d], at: [x, h - on * s - under * c, foot[1] - 0.45 + on * c - under * s], rotate: [heel, 0, 0], material }
}
/** Banc plat : dessus à `h`. */
export const bench = (h = 4.3, z0 = -9, z1 = 2.6, w = 2.9): Shape[] => [
  block(w, 0.8, z1 - z0, 0, (z0 + z1) / 2, h - 0.8), block(0.5, h - 0.8, 0.5, 0, z1 - 1.2, 0, 'steel'), block(0.5, h - 0.8, 0.5, 0, z0 + 1.2, 0, 'steel'), block(3.6, 0.3, 0.6, 0, z1 - 1.2, 0, 'steel'), block(3.6, 0.3, 0.6, 0, z0 + 1.2, 0, 'steel'),
]
/** Dossier ou coussin collé au tronc dans la pose affichée, avec un pied au sol. */
export const pad = (at: Shape['at'], size: P3, offset: P3 = [0, 0, 0], rotate?: P3): Shape => ({ shape: 'box', size, at, offset, rotate, material: 'pad' })
export const step = (h: number, z = 0, { w = 5, d = 4, x = 0 } = {}): Shape[] => [block(w, h, d, x, z, 0, 'wood')]
export const chair = (h = SEAT): Shape[] => [
  block(4.2, 0.45, 4.2, 0, 0.2, h - 0.45), block(4, 3.6, 0.35, 0, -2, h + 1.2),
  ...[-1.8, 1.8].flatMap((x) => [block(0.25, h - 0.45, 0.25, x, 2, 0, 'steel'), block(0.25, h + 4.4, 0.25, x, -2, 0, 'steel')]),
]
export const wall = (z: number, w = 13): Shape[] => [{ ...block(w, 21, 0.4, 0, z + Math.sign(z) * 0.2, 0, 'wall'), background: true }]
export const sideWall = (x: number, d = 13): Shape[] => [{ ...block(0.4, 21, d, x + Math.sign(x) * 0.2, 0, 0, 'wall'), background: true }]
/** Montants derrière le personnage. */
export const rack = (z = -3, h = 19): Shape[] => [-6, 6].map((x) => ({ ...block(0.5, h, 0.5, x, z, 0, 'dark'), background: true }))
/** Barre fixe à la hauteur `y`. */
export const highBar = (y: number, z = 0, w = 13): Shape[] => [
  { shape: 'cylinder', size: [0.16, w], at: [0, y, z], material: 'steel' }, ...[-w / 2, w / 2].map((x) => ({ ...block(0.4, y + 0.3, 0.4, x, z, 0, 'dark'), background: true })),
]
/** Poulie : colonne, câble jusqu'à la prise. */
export const cable = (from: P3, end: Shape['at'] = 'hands'): Shape[] => [
  { shape: 'line', size: [0.06], at: from, end, material: 'steel', background: true }, { shape: 'cylinder', size: [0.45, 0.25], at: from, material: 'dark', background: true },
  { ...block(0.9, 21, 0.7, from[0] + (Math.abs(from[0]) > 3 ? Math.sign(from[0]) * 0.8 : 0), from[2] + (Math.abs(from[0]) > 3 ? 0 : Math.sign(from[2] || 1) * 0.8), 0, 'dark'), background: true },
]
export const handle = (w = 5, at: Shape['at'] = 'hands'): Shape => ({ shape: 'cylinder', size: [0.15, w], at, material: 'steel' })
/** Barres parallèles : une barre ronde, tenue dans l'axe du poing (pouce devant, doigts par l'extérieur, paume en appui dessus). */
const DIP_Y = 9.1
export const ON_BARS: Arm = { hand: [2.5, DIP_Y, 0.6], elbow: [0.35, 0, -1], fingers: [0.5, -0.86, 0], palm: [-0.86, -0.5, 0] }
export const dipBar = (x: number, length = 9, z = 0): Shape => ({ shape: 'cylinder', size: [0.17, length], at: [x, DIP_Y, z], rotate: [0, 90, 0], material: 'steel' })
/** Élastique, sangle ou corde tendue entre deux points. */
export const link = (at: Shape['at'], end: Shape['at'], material: Shape['material'] = 'band', r = material === 'band' || material === 'strap' ? 0.13 : 0.09): Shape => ({ shape: 'line', size: [r], at, end, material })
/** Rouleau de massage couché dans l'axe x. */
export const roller = (z: number, y = 0.75, x = 0, w = 4.5, yaw = 0): Shape[] => [{ shape: 'cylinder', size: [0.75, w], at: [x, y, z], rotate: [0, yaw, 0], material: 'dark' }]
export const smallBall = (at: Shape['at'], r = 0.36, offset?: P3): Shape[] => [{ shape: 'sphere', size: [r], at, offset, material: 'accent' }]

// ---------- Marche et course : le sol défile, le pied d'appui avance avec lui
type Gait = { step?: number; stance?: number; lift?: number; kick?: number; y?: number; bounce?: number; tilt?: number; width?: number; arms?: Arm; swing?: number; elbow?: number; pose?: Pose; seconds?: number; heel?: number; toe?: number; slope?: number; base?: number }
/** Cycle complet. step : longueur du pas au sol ; stance : part du cycle en appui (< 0.5 : course, avec un temps de suspension). */
export function gait(g: Gait = {}): Pick<Exercise, 'start' | 'flow' | 'rest' | 'steps' | 'travel'> {
  const { step: L = 5, stance = 0.6, lift: up = 1, kick = 22, y = 9, bounce = 0.15, tilt = 3, width = 0.9, swing = 22, elbow = 18, seconds = 1.5, heel = 12, toe = 34, slope = 0, base = 0 } = g
  const foot = (p: number): Leg => {
    p = ((p % 1) + 1) % 1
    const s = p / stance, w = (p - stance) / (1 - stance)
    const z = p < stance ? L / 2 - L * s : -L / 2 + L * (w * w * (3 - 2 * w)), h = p < stance ? 0 : Math.sin(Math.PI * w) * up
    const r = p < stance ? (s < 0.2 ? -heel * (1 - s / 0.2) : s > 0.6 ? toe * ((s - 0.6) / 0.4) : 0) : w < 0.5 ? toe + kick * Math.sin(Math.PI * w * 2) : -heel * (w * 2 - 1)
    return { foot: [width, z], h: base + h + z * slope, heel: r, yaw: 5 }
  }
  const at = (p: number): Pose => {
    const c = Math.cos(2 * Math.PI * p)
    const high = stance < 0.5 ? -Math.cos(4 * Math.PI * (p - stance / 2)) : Math.cos(4 * Math.PI * (p - 0.05)) * -1
    const free: Pose = g.arms || g.pose?.arms ? { arms: g.arms } : { armR: { up: (stance < 0.5 ? 2 : 14) + swing * c, plane: 6, bend: elbow, turn: -8 }, armL: { up: (stance < 0.5 ? 2 : 14) - swing * c, plane: 6, bend: elbow, turn: -8 } }
    return { y: y + bounce * high, z: 0, tilt, turn: -5 * c, twist: 9 * c, legL: foot(p), legR: foot(p + 0.5), ...free, ...g.pose }
  }
  const n = 12
  return { start: at(0), ...loop(Array.from({ length: n - 1 }, (_, i) => at((i + 1) / n)), seconds), travel: L / stance }
}

// ---------- Allongé sur un banc : hanches à z = 0, épaules vers -4,7
export const ON_BENCH: Pose = { on: 4.3, z: 0, tilt: -90, bend: -6, neck: [4, 0, 0], legs: { foot: [2.4, 3.2], yaw: 14, knee: [0.5, 1, 0.6] } }
/** Barre au-dessus de la poitrine, bras tendus, puis au contact. */
export const PRESS_TOP: Arm = { hand: [3.1, 11.45, -4.35], elbow: [1, -0.8, 0.5], thumb: 'in' }
/** Suspendu à une barre fixe à `BAR_Y`. */
export const BAR_Y = 21
export const hang = (x = 3, elbow: P3 = [1, -0.5, 0.1], thumb: Arm['thumb'] = 'in'): Pose => ({ y: 9.72, z: -0.35, tilt: 2, neck: [-6, 0, 0], arms: { hand: [x, BAR_Y, 0], elbow, thumb }, legs: { hip: 10, bend: 42, abd: 1, point: 30 } })
/** Buste penché, dos plat, pour les rowings. */
export const BENT: Pose = { y: 7.9, tilt: 66, legs: { foot: [1.4, 0], yaw: 8 } }

/** Aplati sur le dos ou sur le ventre, en appui sur les avant-bras. */
export const FOREARM_PLANK: Pose = { y: 2.5, z: 0.95, tilt: 84, neck: [-4, 0, 0], legs: { foot: [0.9, -9.1], yaw: 0, heel: 68 }, arms: { hand: [1, 0.35, 8.3], elbow: [0.4, -1, -0.5], thumb: 'up' } }

// ---------- Haltérophilie : les temps d'un tirage
export { CLEAN_GRIP, FRONT_RACK, RACK_OFF }
export const PULL_FLOOR: Pose = { y: 6.1, bar: 2.25, tilt: 55, legs: { foot: [1.2, 0], yaw: 10 }, arms: { hang: [CLEAN_GRIP, 1.5], thumb: 'in' } }
export const PULL_KNEE: Pose = { y: 8, tilt: 52, arms: { hang: [CLEAN_GRIP, 1.7], thumb: 'in' } }
export const PULL_HIP: Pose = { y: 8.6, tilt: 14, arms: { hang: [CLEAN_GRIP, 1.85], thumb: 'in' } }
/** Extension complète : hanches, genoux et chevilles, les coudes commencent à monter sur les côtés. */
export const PULL_HIGH: Pose = { y: 10.05, tilt: -6, legs: { foot: [1.2, 0], yaw: 10, heel: 40 }, arms: { hand: [CLEAN_GRIP, 10.2, 2.6], elbow: [1, 0, -0.6], thumb: 'in' } }
/** Point le plus haut de la barre : coudes hauts sur les côtés, puis le corps descend. */
export const PULL_UP: Pose = { y: 9.9, tilt: -2, legs: { foot: [1.3, 0], yaw: 11, heel: 32 }, arms: { hand: ['chest', CLEAN_GRIP, -0.75, 2.2], elbow: [1, 0.3, -0.35], fingers: [-0.2, -1, 0.15], palm: [0, -0.15, -1], local: true } }
/** Passage sous la barre : elle monte près de la poitrine, les coudes tournent vers l'avant. */
export const PULL_TURN: Pose = { y: 9, tilt: 4, legs: { foot: [1.5, 0], yaw: 14, heel: 10 }, arms: { hand: ['chest', CLEAN_GRIP, 0.2, 2.2], elbow: [0.3, -1, 0.6], fingers: [-0.2, -0.75, -0.65], palm: [0, 0.65, -0.75], local: true } }
/** Retour : la barre redescend devant le ventre, coudes sous puis au-dessus d'elle. */
export const PULL_DOWN: Pose = { y: 9.1, tilt: 2, arms: { hand: ['chest', CLEAN_GRIP, -1.6, 2.4], elbow: [0.4, -0.6, -1], fingers: [-0.2, -1, 0.1], palm: [0, -0.1, -1], local: true } }
/** Barre reçue sur les épaules : la position des bras vient de `frontRack.ts`, seules la profondeur et l'inclinaison changent. */
export const RACK_HIGH: Pose = { y: 7.7, tilt: 10, legs: { foot: [1.8, 0], yaw: 18, heel: 0 }, ...FRONT_RACK }
export const RACK_LOW: Pose = { depth: 1, tilt: 20, legs: { foot: [1.8, 0], yaw: 18, heel: 0 }, ...FRONT_RACK }
export const RACK_STAND: Pose = { depth: 0, tilt: 0, legs: { foot: [1.8, 0], yaw: 18, heel: 0 }, ...FRONT_RACK }

// ---------- Sauts. Talon levé : le pied est posé sur l'avant, puis quitte le sol.
export const CROUCH: Pose = { y: 6.9, tilt: 46, legs: { foot: [1.4, 0], yaw: 8 }, arms: { up: -38, plane: -36, bend: 14 } }
export const TOES_UP: Pose = { y: 10.1, tilt: 2, z: 0, legs: { foot: [1.4, 0], yaw: 8, heel: 46 }, arms: { up: 60, plane: 8, bend: 12 } }
export const IN_AIR: Pose = { y: 13, tilt: 2, z: 0, legs: { foot: [1.4, 0], h: 2.9, yaw: 8, heel: 50 }, arms: { up: 165, plane: 8, bend: 10 } }
export const LANDING: Pose = { y: 7.3, tilt: 38, legs: { foot: [1.4, 0], yaw: 8, heel: 0 }, arms: { up: 30, plane: 6, bend: 30 } }

// ---------- Burpee : pieds à z = 0, mains à z = 4,2
export const HANDS_DOWN: Pose = { y: 4.3, z: -0.4, tilt: 76, legs: { foot: [1.4, 0], yaw: 4, heel: 40 }, arms: floor(2.1, 4.2) }
export const HANDS_PLANK: Pose = { y: 4.2, z: -0.3, tilt: 73, neck: [-6, 0, 0], legs: { foot: [0.9, -9.9], yaw: 0, heel: 68 }, arms: floor(2.1, 4.2) }
export const CHEST_DOWN: Pose = { y: 1.55, z: 0.15, tilt: 87, neck: [-8, 0, 0], legs: { foot: [0.9, -9.9], yaw: 0, heel: 68 }, arms: floor(2.4, 4.2, [0.6, 0.3, -1]) }

// ---------- Machines de cardio
/** Pédalage : hanches, axe du pédalier et longueur de manivelle fixés ; le pied suit la pédale. */
export function pedal({ seconds = 0.9, tilt = 32, hip = [10.7, -2.2], center = [3, 0.6], crank = 1.3, arms, y = 0 }: { seconds?: number; tilt?: number; hip?: [number, number]; center?: [number, number]; crank?: number; arms: (c: number) => Pose; y?: number }): Pick<Exercise, 'start' | 'flow' | 'rest' | 'steps'> {
  const foot = (a: number): Leg => ({ ankle: [1.05, center[0] + crank * Math.cos(a) + 1.05, center[1] + crank * Math.sin(a) - 1.05], point: 8 + 8 * Math.sin(a), knee: [0.05, 0.4, 1] })
  const at = (p: number): Pose => { const a = 2 * Math.PI * p; return { y: hip[0] + y * Math.cos(a), z: hip[1], x: 0, tilt, roll: 0, legL: foot(a), legR: foot(a + Math.PI), ...arms(Math.cos(a)) } }
  return { start: at(0), ...loop(Array.from({ length: 11 }, (_, i) => at((i + 1) / 12)), seconds) }
}
/** Pédalier, pédales, cadre et selle. */
export const bikeFrame = (hip: [number, number] = [10.7, -2.2], center: [number, number] = [3, 0.6], crank = 1.3): Shape[] => [
  { shape: 'cylinder', size: [0.85, 0.2], at: [0.45, ...center], material: 'dark' }, { shape: 'box', size: [0.18, crank * 2, 0.32], at: [0, ...center], turns: 1, material: 'steel', offset: [0.62, 0, 0] }, { shape: 'box', size: [0.18, crank * 2, 0.32], at: [0, ...center], turns: 1, material: 'steel', offset: [-0.62, 0, 0] },
  ...(['footL', 'footR'] as const).map((f): Shape => ({ shape: 'box', size: [1, 0.22, 0.85], at: [f, 0, -0.72, 1.05], material: 'dark' })),
  block(1.5, 0.45, 2.5, 0, hip[1] + 0.2, hip[0] - 1.55), link([0, hip[0] - 1.5, hip[1]], [0, center[0], center[1] - 0.2], 'dark', 0.24), block(4, 0.35, 0.7, 0, -4.6, 0, 'dark'), block(4, 0.35, 0.7, 0, 5.4, 0, 'dark'), block(0.5, 0.4, 10, 0, 0.4, 0.1, 'dark'), link([0, 0.4, 0.4], [0, center[0], center[1]], 'dark', 0.3),
]

// ---------- Postures de mobilité
/** Fessiers sur les talons, bras tendus devant. */
export const CHILD: Pose = { pin: ['shinL', 1.1, 0.55, 0], tilt: 82, bend: 30, neck: [-2, 0, 0], legs: { hip: 142, abd: 0, rot: 0, bend: 150, point: 78 }, arms: floor(1.8, 6, [1, 0.3, 0]) }
/** Assis au sol, jambes tendues, mains en appui derrière. */
export const LONG_SIT: Pose = { y: 1, z: 0, tilt: -20, neck: [6, 0, 0], legs: { hip: 71, bend: 2, abd: 3, point: 4 }, arms: { hand: [2.3, 0.02, -2.9], elbow: [0.5, 0, -1], palm: 'down', fingers: [0.5, 0, -1] } }
/** Assis au sol, genoux fléchis, mains en appui derrière. */
export const SIT_BACK: Pose = { ...LONG_SIT, tilt: -24, legs: { foot: [2.2, 4.8], yaw: 12, knee: [0.1, 1, 0.3] }, arms: { hand: [2.3, 0.02, -3.4], elbow: [0.5, 0, -1], palm: 'down', fingers: [0.5, 0, -1] } }
/** Allongé en travers de l'image (tête à gauche). `tilt` tourne le corps autour de son axe : -90 sur le dos, 0 sur le côté droit, 90 sur le ventre. */
export const ACROSS: Pose = { on: 0, x: 0, z: 0, roll: 90, neck: [0, 0, 0] }
/** Assis au sol, jambe gauche fléchie devant, jambe droite fléchie sur le côté. */
export const NINETY: Pose = { y: 1.05, x: 0, z: 0, tilt: -10, neck: [0, 0, 0], legL: { ankle: [-1.3, 0.55, 4.3], knee: [1, 0, 0.6], point: 10 }, legR: { ankle: [4.6, 0.55, -2.8], knee: [1, 0, 0.9], point: 10 }, arms: { hand: [3.1, 0.02, -2.2], elbow: [0.6, 0, -1], palm: 'down', fingers: [0.7, 0, -1] } }
export const FOREARMS: Arm = { hand: [1.7, 0.35, 7.2], elbow: [0.3, -1, -0.4], palm: 'down', fingers: 'fwd' }
/** Chien tête en bas. */
export const DOWN_DOG: Pose = { y: 8.6, z: -0.6, tilt: 138, neck: [4, 0, 0], legs: { foot: [1, -4.3], yaw: 0, heel: 8 }, arms: { hand: [2, 0.02, 5.7], elbow: [1, 0, 0], palm: 'down', fingers: 'fwd' } }
export const COBRA: Pose = { y: 1.15, z: 0.4, tilt: 74, bend: -56, neck: [-6, 0, 0], legs: { hip: -14, bend: 0, abd: 0, point: 72 }, arms: floor(2.1, 4.2, [0.5, 0, -1]) }
/** Plans rapprochés. */
export const NECK_VIEW = { on: ['chest', 0, 1.6, 0.4], half: 5.2 } as const
