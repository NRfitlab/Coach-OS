import { exercise, IN_AIR, TOES_UP } from '../engine/kit'

export default exercise({
  name: 'Squat jump',
  label: 'Saut squat',
  main: ['quadriceps', 'fessiers'],
  help: ['mollets'],
  start: { y: 6.6, tilt: 42, legs: { foot: [1.5, 0], yaw: 12, heel: 0 }, arms: { up: 56, plane: 12, turn: -40, bend: 30 } },
  rest: 0.6,
  steps: [{ to: { ...TOES_UP, arms: { up: -26, plane: -30, bend: 12 }, legs: { foot: [1.5, 0], yaw: 12, heel: 46 } }, in: 0.28, ease: 'push' }, { to: { ...IN_AIR, legs: { foot: [1.5, 0], h: 2.7, yaw: 12, heel: 50 }, y: 12.8, arms: { up: -30, plane: -30, bend: 12 } }, in: 0.3, ease: 'land', effort: 0.7 }, { to: { ...TOES_UP, arms: { up: 10, plane: 10, bend: 20 }, legs: { foot: [1.5, 0], yaw: 12, heel: 46 } }, in: 0.3, ease: 'push', effort: 0.5 }, { in: 0.36, ease: 'land', effort: 0.8 }],
})
