import { exercise, circle } from '../engine/kit'
import type { Pose } from '../engine/types'

const at = (c: number, s: number): Pose => ({ y: 7.7 + 0.25 * s, x: 0.7 * s, z: -1.9 + 0.8 * c, tilt: 48 - 6 * c, legs: { foot: [0.8, 0], yaw: 2, knee: [0, 0, 1] }, legL: { knee: [0.45 * s, 0, 1] }, legR: { knee: [-0.45 * s, 0, 1] }, arms: { hand: ['thighL', 0, -4, 1.3], elbow: [1, 0.2, -0.3] } })

export default exercise({
  name: 'Standing knee circles',
  label: 'Cercles de genoux debout',
  main: [],
  help: ['quadriceps', 'ischios'],
  start: at(1, 0),
  ...circle(at, 3.2),
  view: { az: 30 },
})
