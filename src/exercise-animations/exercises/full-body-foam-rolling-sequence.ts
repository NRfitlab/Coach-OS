import { exercise, crossed, roller } from '../engine/kit'
import type { Arm, Pose } from '../engine/types'

const prop = { hand: [2.3, 0.02, -3.2], elbow: [0.4, 0, -1], palm: 'down', fingers: [0.5, 0, -1] } as const
const calves = (z: number): Pose => ({ y: 1.9, z, tilt: -36, neck: [8, 0, 0], legs: { ankle: [0.9, 1.9, 8.4 + z], knee: [0, 1, 0], point: 10 }, arms: prop })
const thighs = (z: number): Pose => ({ y: 2.2, z: z + 3.4, tilt: -42, neck: [8, 0, 0], legs: { ankle: [0.9, 1.7, 11.9 + z], knee: [0, 1, 0], point: 10 }, arms: { ...prop, hand: [2.3, 0.02, 0.4] } })
const seat = (z: number): Pose => ({ y: 2.55, z: z + 6.1, tilt: -44, neck: [8, 0, 0], legs: { foot: [1.4, 10.4], yaw: 6, knee: [0, 1, 0.2] }, arms: { ...prop, hand: [2.3, 0.02, 2.6] } })
const back = (z: number): Pose => ({ y: 2, z: z + 9.6, tilt: -92, neck: [22, 0, 0], legs: { foot: [1.4, 13.2], yaw: 4 }, arms: crossed(-92) })

/** Les bras passent au large du buste entre l'appui au sol et les bras croisés. */
const open: Arm = { hand: ['chest', 3.6, -1.5, 2], elbow: [1, -0.3, -0.6] }

export default exercise({
  name: 'Full-body foam rolling sequence',
  label: 'Séquence de rouleau pour le corps entier',
  main: ['mollets', 'ischios', 'fessiers', 'hautdos'],
  help: [],
  start: calves(0.8),
  rest: 0.1,
  steps: [
    ...[calves(-0.8), calves(0.6), thighs(0.8), thighs(-0.8), seat(0.6), seat(-0.5)].map((to) => ({ to, in: 1.1, hold: 0.05, effort: 0.8 })),
    { to: { ...back(0.9), y: 2.3, z: 8.6, tilt: -60, arms: open }, in: 0.7, via: true, ease: 'push', effort: 0.6 },
    ...[back(0.9), back(-0.7), back(0.6)].map((to) => ({ to, in: 1.1, hold: 0.05, effort: 0.8 })),
    { to: { ...seat(0.6), z: 5.2, tilt: -45, arms: open }, in: 1, via: true, ease: 'push', effort: 0.2 },
    { to: calves(0.79), in: 1, ease: 'land', effort: 0.2 },
  ],
  props: roller(6),
  view: { az: 72 },
})
