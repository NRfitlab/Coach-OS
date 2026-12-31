import { dumbbells, exercise, HANDS_DOWN, HANDS_PLANK, mirror } from '../engine/kit'
import type { Arm, Pose } from '../engine/types'

/** Mains sur les haltères, posés au sol à z = 4,2 du début à la fin de la partie au sol. */
const low: Arm = { hand: [2.1, 0.66, 4.2], elbow: [0.6, 0.1, -1], thumb: 'fwd' }
const feet = { foot: [2, -9.9], yaw: 0, heel: 68 } as const, stand = { foot: [2, 0], yaw: 14, heel: 0 } as const
const plank: Pose = { ...HANDS_PLANK, y: 4.6, tilt: 71, legs: feet, arms: low }
const row: Pose = { ...plank, x: -0.4, armR: low, armL: { hand: [2.35, 2.95, 2.75], elbow: [0.2, 0.7, -1], thumb: 'fwd' } }
const tuck: Pose = { ...HANDS_DOWN, y: 5.8, z: -0.8, tilt: 50, bend: 44, legs: { foot: [2, 0], yaw: 8, heel: 60 }, arms: low }
const racked: Arm = { hand: ['chest', 2.4, 1.5, 2.6], elbow: [0.3, -1, 0.5], thumb: [0, 0.3, -1] }
/** Entre la cuisse et l'épaule : les haltères montent près du corps, pouces vers le haut. */
const curl: Arm = { hand: [2.4, 10.4, 4], elbow: [0.5, -0.4, -1], thumb: [0, 1, 0.2] }

export default exercise({
  name: 'Man maker',
  label: 'Man maker',
  main: ['quadriceps', 'pectoraux', 'dorsaux', 'deltoides'],
  help: ['abdominaux', 'fessiers', 'triceps'],
  start: plank,
  rest: 0.3,
  steps: [
    { to: { ...plank, y: 2.1, z: 0.1, tilt: 85, arms: { ...low, elbow: [0.7, 0.2, -1] } }, in: 0.9, hold: 0.1, effort: 0.7 }, { to: plank, in: 0.7, hold: 0.1 },
    { to: row, in: 0.65, hold: 0.2 }, { to: plank, in: 0.6, hold: 0.1, effort: 0.6 }, { to: mirror(row), in: 0.65, hold: 0.2 }, { to: plank, in: 0.6, hold: 0.1, effort: 0.6 },
    // les pieds reviennent, puis les haltères montent aux épaules
    { to: tuck, in: 0.6, ease: 'smooth', effort: 0.7 },
    { to: { y: 7.4, z: -1.3, tilt: 56, legs: stand, arms: { hand: [3, 5, 3], elbow: [1, 0, -0.5], thumb: 'fwd' } }, in: 0.55, effort: 0.6 },
    { to: { y: 8.6, z: -0.6, tilt: 18, legs: stand, arms: curl }, in: 0.4, via: true, ease: 'push' }, { to: { y: 9.1, z: -0.2, tilt: 2, legs: stand, arms: racked }, in: 0.4, ease: 'land' },
    { to: { y: 4.9, z: -1.1, tilt: 22, legs: stand, arms: racked }, in: 1, hold: 0.15 },
    { to: { y: 9.2, z: -0.1, tilt: 0, legs: stand, arms: racked }, in: 0.75, via: true, ease: 'push' },
    { to: { y: 9.25, z: 0, tilt: 0, legs: stand, arms: { reach: [2.4, 0.4], elbow: [1, -0.3, 0.3], thumb: [0, 0.2, -1] } }, in: 0.45, hold: 0.5, ease: 'land' },
    { to: { y: 9.1, z: -0.2, tilt: 2, legs: stand, arms: racked }, in: 0.75, effort: 0.4 }, { to: { y: 8.6, z: -0.6, tilt: 18, legs: stand, arms: curl }, in: 0.4, via: true, ease: 'push', effort: 0.4 },
    { to: { y: 7.4, z: -1.3, tilt: 56, legs: stand, arms: { hand: [3, 5, 3], elbow: [1, 0, -0.5], thumb: 'fwd' } }, in: 0.65, effort: 0.4 },
    { to: tuck, in: 0.5, effort: 0.5 }, { in: 0.6, effort: 0.6 },
  ],
  grip: 1,
  props: dumbbells(),
  view: { az: 60 },
})
