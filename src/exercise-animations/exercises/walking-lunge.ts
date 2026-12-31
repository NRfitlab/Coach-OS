import { exercise, AT_SIDES, STAND, dumbbells, mirror } from '../engine/kit'

const L = { y: 5.25, z: 0, tilt: 5, legL: { foot: [1.1, 4], yaw: 3 }, legR: { foot: [1.1, -4], heel: 60, yaw: 0 } } as const

export default exercise({
  name: 'Walking lunge',
  label: 'Fente marchée',
  main: ['quadriceps', 'fessiers'],
  help: ['ischios'],
  start: { ...STAND, y: 9, z: -0.5, arms: AT_SIDES },
  rest: 0.2,
  steps: [{ to: L, in: 1.3, hold: 0.3, travel: 4 }, { in: 1.3, hold: 0.2, travel: 4 }, { to: mirror(L), in: 1.3, hold: 0.3, travel: 4 }, { in: 1.3, travel: 4 }],
  grip: 1, load: 0.3,
  props: dumbbells(),
  view: { az: 62 },
})
