import { exercise, CROUCH, IN_AIR, LANDING, STAND, TOES_UP } from '../engine/kit'

export default exercise({
  name: 'Countermovement jump',
  label: 'Saut avec contre-mouvement',
  main: ['quadriceps', 'fessiers'],
  help: ['mollets'],
  start: { ...STAND, legs: { foot: [1.4, 0], yaw: 8, heel: 0 }, arms: { up: 20, plane: 10, bend: 20 } },
  rest: 0.8,
  steps: [{ to: CROUCH, in: 0.5, effort: 0.6 }, { to: TOES_UP, in: 0.26, ease: 'push' }, { to: IN_AIR, in: 0.32, ease: 'land', effort: 0.7 }, { to: { ...TOES_UP, arms: { up: 90, plane: 6, bend: 20 } }, in: 0.32, ease: 'push', effort: 0.5 }, { to: LANDING, in: 0.26, hold: 0.25, ease: 'land', effort: 0.8 }, { in: 0.8 }],
})
