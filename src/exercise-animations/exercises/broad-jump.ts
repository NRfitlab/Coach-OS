import { exercise, CROUCH, STAND, TOES_UP } from '../engine/kit'

export default exercise({
  name: 'Broad jump',
  label: 'Saut en longueur',
  main: ['fessiers', 'quadriceps'],
  help: ['ischios', 'mollets'],
  start: { ...STAND, z: -0.6, legs: { foot: [1.4, 0], yaw: 6, heel: 0 } },
  rest: 0.7,
  steps: [{ to: { ...CROUCH, z: -0.4 }, in: 0.55, effort: 0.6 }, { to: { ...TOES_UP, z: 3, y: 9.6, tilt: 22, legs: { foot: [1.4, 0], yaw: 6, heel: 58 }, arms: { up: 50, plane: 6, bend: 10 } }, in: 0.26, ease: 'push' }, { to: { y: 11, z: 1.8, tilt: 34, legs: { foot: [1.4, 3.4], h: 3.2, yaw: 6, heel: 16 }, arms: { up: 110, plane: 6, bend: 10 } }, in: 0.3, ease: 'linear', travel: 9, effort: 0.6 }, { to: { y: 6.4, z: -1.4, tilt: 48, legs: { foot: [1.4, 0], yaw: 6, heel: 0 }, arms: { up: 70, plane: 16, bend: 10 } }, in: 0.32, hold: 0.35, ease: 'linear', travel: 9, effort: 0.9 }, { in: 0.8 }],
  view: { az: 62 },
})
