import { exercise, CHEST_DOWN, CROUCH, HANDS_DOWN, HANDS_PLANK, STAND, TOES_UP } from '../engine/kit'

export default exercise({
  name: 'Burpee broad jump',
  label: 'Burpee avec saut en longueur',
  main: ['quadriceps', 'fessiers', 'deltoides', 'abdominaux'],
  help: [],
  start: STAND,
  rest: 0.3,
  steps: [{ to: { y: 6.6, z: -1, tilt: 54, legs: { foot: [1.4, 0], yaw: 6, heel: 8 }, arms: { hand: [2.1, 3.6, 3.4], elbow: [0.6, 0, -1], palm: 'down', fingers: 'fwd' } }, in: 0.42, effort: 0.4 }, { to: HANDS_DOWN, in: 0.34, effort: 0.4 }, { to: HANDS_PLANK, in: 0.35, ease: 'land', effort: 0.7 }, { to: CHEST_DOWN, in: 0.4, effort: 0.7 }, { to: HANDS_PLANK, in: 0.4 }, { to: HANDS_DOWN, in: 0.35 }, { to: { ...CROUCH, z: 0 }, in: 0.4, effort: 0.7 }, { to: { ...TOES_UP, z: 2.2, tilt: 16, legs: { foot: [1.4, 0], yaw: 6, heel: 56 }, arms: { up: 18, plane: 6, bend: 12 } }, in: 0.24, ease: 'push' }, { to: { y: 10.8, z: 1.6, tilt: 26, legs: { foot: [1.4, 2.4], h: 3, yaw: 6, heel: 20 }, arms: { up: 84, plane: 6, bend: 10 } }, in: 0.24, ease: 'linear', travel: 5, effort: 0.6 }, { to: { y: 6.8, z: -1.2, tilt: 44, legs: { foot: [1.4, 0], yaw: 6, heel: 0 }, arms: { up: 60, plane: 6, bend: 10 } }, in: 0.26, hold: 0.15, ease: 'linear', travel: 5 }, { in: 0.7 }],
  grip: -0.6,
  view: { az: 62 },
})
