import { footPlate, exercise, block, handle, link } from '../engine/kit'
import type { Pose, Step } from '../engine/types'

/** Réglages du geste. Longueurs en dm, angles en degrés, durées en secondes. */
const SETUP = {
  /** Hauteur de la poignée : celle de la chaîne, constante, donc une chaîne toujours horizontale. */
  chain: 6.75,
  /** Poses clés. `seat` : place du bassin sur le rail ; `lean` : buste vers l'avant (+) ou l'arrière (-) ; `elbow` : flexion des coudes. */
  attack: { seat: 1.3, lean: 22, elbow: 9 },
  finish: { seat: -3.56, lean: -12, elbow: 129 },
  /** Traction : jambes, buste, bras. Chaque segment a son départ et son arrivée ; les chevauchements évitent que la poignée marque un arrêt. */
  drive: { legs: [0, 0.68], trunk: [0.44, 0.84], arms: [0.66, 1.1], end: 1.1, hold: 0.06 },
  /** Retour, deux fois plus lent : bras, buste, jambes. */
  recovery: { arms: [0, 0.6], trunk: [0.38, 1.04], legs: [0.84, 2.26], end: 2.26 },
} as const
const { chain: CHAIN, attack, finish, drive, recovery } = SETUP

const feet = { foot: [0.9, 5.62], h: 1.64, heel: -42, yaw: 2, knee: [0.15, 1, 0.2] } as const
const rad = Math.PI / 180
/** La place de la poignée découle du bassin, du buste et des coudes : un bras tendu reste tendu quand le buste ou les jambes bougent. */
const at = (z: number, tilt: number, bend: number): Pose => {
  const a = tilt * rad, shoulder = [3.7 + 4.92 * Math.cos(a) - 0.58 * Math.sin(a), z + 0.58 * Math.cos(a) + 4.92 * Math.sin(a)], reach = 18.55 + 17.57 * Math.cos(bend * rad), k = bend / 128
  return { y: 3.7, z, tilt, arms: { hand: [1.1, CHAIN, shoulder[1] + Math.sqrt(reach - 0.9 - (shoulder[0] - CHAIN) ** 2)], elbow: [0.6 - 0.1 * k, -0.6 + 0.2 * k, -0.6 - 0.4 * k], thumb: 'in' } }
}
/** Part du trajet faite à l'instant `t`, départ et arrivée en douceur. */
const part = ([from, to]: readonly number[], t: number) => { const x = Math.min(1, Math.max(0, (t - from) / (to - from))); return x * x * (3 - 2 * x) }
const mix = (a: number, b: number, u: number) => a + (b - a) * u
/** `legs`, `trunk`, `arms` : 0 à l'attaque, 1 en fin de traction. */
const pose = (legs: number, trunk: number, arms: number) => at(mix(attack.seat, finish.seat, legs), mix(attack.lean, finish.lean, trunk), mix(attack.elbow, finish.elbow, arms))
const N = 20, M = 32
const pull = Array.from({ length: N }, (_, i): Step => { const t = (drive.end * (i + 1)) / N; return { to: pose(part(drive.legs, t), part(drive.trunk, t), part(drive.arms, t)), in: drive.end / N, via: i < N - 1, hold: i < N - 1 ? 0 : drive.hold, effort: 1 } })
const back = Array.from({ length: M }, (_, i): Step => { const t = (recovery.end * (i + 1)) / M; return { to: i < M - 1 ? pose(1 - part(recovery.legs, t), 1 - part(recovery.trunk, t), 1 - part(recovery.arms, t)) : undefined, in: recovery.end / M, via: i < M - 1, effort: 0.3 } })

export default exercise({
  name: 'Row ergometer',
  label: 'Rameur (ergomètre)',
  main: ['dorsaux', 'quadriceps'],
  help: ['hautdos', 'ischios'],
  start: { ...pose(0, 0, 0), legs: feet },
  rest: 0,
  // propulsion : jambes, buste, bras ; retour : bras, buste, jambes
  steps: [...pull, ...back],
  grip: 1,
  props: [handle(4), { ...link('hands', [0, CHAIN, 12.2], 'steel', 0.05) }, block(0.7, 0.5, 18.8, 0, 1.9, 1.7, 'steel'), { shape: 'box', size: [2.6, 0.45, 2], at: ['pelvis', 0, 0, 0], offset: [0, -0.96, 0], level: true, material: 'pad' }, { shape: 'cylinder', size: [2.4, 1.1], at: [0, 4.75, 13], material: 'dark' }, footPlate(feet, 3.2), block(3.6, 0.4, 0.6, 0, -7, 0, 'dark'), block(0.4, 1.8, 0.4, 0, -7, 0, 'dark'), block(3.6, 0.4, 0.6, 0, 12.6, 0, 'dark'), block(0.4, 5.8, 0.4, 0, 12.2, 4.6, 'dark')],
  view: { az: 72 },
})
