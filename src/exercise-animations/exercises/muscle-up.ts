import { BAR_Y, exercise, hang, highBar } from '../engine/kit'
import type { Pose } from '../engine/types'

/** Barre haute : les pieds pendent sans toucher le sol. */
const H = BAR_Y + 1.2
const legs = { hip: 14, bend: 34, abd: 1, point: 34 } as const
type Elbow = readonly [number, number, number]
/** Hanches, inclinaison du buste, hanche fléchie, coude. La barre est fixe : c'est le corps qui recule pour la contourner, puis passe au-dessus. */
const at = (y: number, z: number, tilt: number, bend: number, hip: number, elbow: Elbow, knee = 34): Pose => ({ y, z, tilt, bend, neck: [-tilt * 0.4, 0, 0], legs: { ...legs, hip, bend: knee }, arms: { elbow } })
const PULL = at(14.4, -1.5, -8, 0, 22, [0.9, -0.8, -0.3])
/** Poitrine derrière la barre, coudes encore dessous. */
const HIGH = at(17.2, -2.7, -6, 0, 30, [0.8, -0.7, -0.8])
/** Bascule : le buste penche par-dessus la barre, les coudes passent derrière puis au-dessus des mains. */
const LEAN = at(19, -3.5, 14, 4, 42, [0.8, 0, -1])
const OVER = at(20.5, -3.4, 30, 6, 50, [0.6, 0.3, -1])
const CHEST = at(21.6, -2.8, 34, 4, 46, [0.5, 0.2, -1], 28)
const PUSH = at(22.8, -2, 25, 0, 30, [0.4, 0, -1], 18)
/** Appui : bras tendus, barre devant le bassin. */
const SUPPORT = at(23.78, -1.5, 16, 0, 12, [0.4, 0, -1], 8)

export default exercise({
  name: 'Muscle-up',
  label: 'Muscle-up',
  main: ['dorsaux', 'triceps'],
  help: ['pectoraux', 'biceps'],
  start: { ...hang(2.9), y: 11, bend: 0, legs, arms: { hand: [2.9, H, 0], elbow: [1, -0.5, 0.1], thumb: 'in' } },
  rest: 0.6,
  steps: [
    { to: PULL, in: 0.6, via: true },
    { to: HIGH, in: 0.3, via: true },
    { to: LEAN, in: 0.24, via: true },
    { to: OVER, in: 0.22, via: true },
    { to: CHEST, in: 0.22, via: true },
    { to: PUSH, in: 0.3, via: true },
    { to: SUPPORT, in: 0.45, hold: 0.7 },
    { to: PUSH, in: 0.5, via: true, effort: 0.6 },
    { to: CHEST, in: 0.35, via: true, effort: 0.7 },
    { to: OVER, in: 0.28, via: true, effort: 0.7 },
    { to: LEAN, in: 0.28, via: true, effort: 0.7 },
    { to: HIGH, in: 0.3, via: true, effort: 0.7 },
    { to: PULL, in: 0.4, via: true, effort: 0.6 },
    { in: 0.7, effort: 0.4 },
  ],
  grip: 1,
  props: highBar(H),
  view: { az: 56 },
})
