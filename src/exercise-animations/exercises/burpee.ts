import { exercise, CHEST_DOWN, CROUCH, HANDS_DOWN, HANDS_PLANK, IN_AIR, STAND, TOES_UP } from '../engine/kit'

export default exercise({
  name: 'Burpee',
  label: 'Burpee',
  main: ['quadriceps', 'fessiers', 'deltoides', 'abdominaux'],
  help: [],
  start: STAND,
  rest: 0.3,
  steps: [{ to: { y: 6.6, z: -1, tilt: 54, legs: { foot: [1.4, 0], yaw: 6, heel: 8 }, arms: { hand: [2.1, 3.6, 3.4], elbow: [0.6, 0, -1], palm: 'down', fingers: 'fwd' } }, in: 0.42, effort: 0.4 }, { to: HANDS_DOWN, in: 0.34, effort: 0.4 }, { to: HANDS_PLANK, in: 0.35, ease: 'land', effort: 0.7 }, { to: CHEST_DOWN, in: 0.45, effort: 0.7 }, { to: HANDS_PLANK, in: 0.4 }, { to: HANDS_DOWN, in: 0.35 }, { to: { ...CROUCH, z: -0.6 }, in: 0.35, effort: 0.7 }, { to: TOES_UP, in: 0.22, ease: 'push' }, { to: { ...IN_AIR, y: 12, legs: { foot: [1.4, 0], h: 1.9, yaw: 8, heel: 50 } }, in: 0.24, ease: 'land', effort: 0.7 }, { to: { ...TOES_UP, arms: { up: 90, plane: 8, bend: 14 } }, in: 0.24, ease: 'push', effort: 0.5 }, { in: 0.45, ease: 'land', effort: 0.3 }],
  grip: -0.6,
  view: { az: 62 },
})
