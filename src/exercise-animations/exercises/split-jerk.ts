import { BAR_PRESS, barbell, exercise, PAST_FACE, RACK_OFF, RACK_STAND } from '../engine/kit'
import type { Arm, Pose } from '../engine/types'

const over: Arm = { reach: [2.75, 0.2], elbow: [1, -0.5, 0.5], thumb: 'in' }
/** Réception : pied gauche devant à plat, pied droit derrière sur l'avant, buste vertical, barre au-dessus des hanches. */
const split: Pose = { y: 7.35, z: 0, tilt: 0, neck: [0, 0, 0], legL: { foot: [1.35, 4], yaw: 2, heel: 0 }, legR: { foot: [1.35, -4.4], yaw: 2, heel: 46 }, arms: over }

export default exercise({
  name: 'Split jerk',
  label: 'Jeté en fente',
  main: ['deltoides', 'triceps'],
  help: ['quadriceps', 'fessiers'],
  start: { ...RACK_STAND, ...RACK_OFF, z: 0, legs: { foot: [1.35, 0], yaw: 10, heel: 0 }, neck: [-12, 0, 0], arms: { ...BAR_PRESS, fingers: [-0.3, 0.3, -0.92], palm: [0, 0.92, 0.3] } },
  rest: 0.7,
  steps: [
    { to: { y: 8.2, z: 0, tilt: 0 }, in: 0.45, effort: 0.5 },
    { to: { y: 9.6, z: -0.3, tilt: 0, neck: [-14, 0, 0], legL: { foot: [1.35, 0.6], yaw: 6, heel: 25 }, legR: { foot: [1.35, -0.6], yaw: 6, heel: 40 }, arms: { hand: [2.75, 17.2, 2.3], elbow: [1, -0.4, 1.8], thumb: 'in' } }, in: 0.3, via: true, ease: 'push' },
    { to: split, in: 0.32, hold: 0.7, ease: 'land' },
    // le pied avant revient d'abord, puis le pied arrière
    { to: { ...split, y: 8.7, z: -0.5, legL: { foot: [1.35, 1], yaw: 6, heel: 0 }, legR: { foot: [1.35, -4.4], yaw: 2, heel: 34 } }, in: 0.6 },
    { to: { depth: 0, z: 0, tilt: 0, neck: [0, 0, 0], arms: over }, in: 0.6, hold: 0.7 },
    { to: { depth: 0, z: 0, tilt: 0, neck: [-14, 0, 0], arms: PAST_FACE }, in: 0.75, via: true, ease: 'push', effort: 0.4 },
    { in: 0.6, ease: 'land' },
  ],
  grip: 1,
  props: barbell(),
  view: { az: 62 },
})
