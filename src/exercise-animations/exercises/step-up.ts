import { exercise, AT_SIDES, dumbbells, through, step } from '../engine/kit'

export default exercise({
  name: 'Step-up',
  label: 'Montée sur box',
  main: ['quadriceps', 'fessiers'],
  help: [],
  start: { z: 0.2, y: 8.5, tilt: 16, legL: { foot: [1, 3.2], h: 4, yaw: 3 }, legR: { foot: [1, -0.6], yaw: 3, heel: 12 }, arms: AT_SIDES },
  ...through({ y: 11.2, z: 1.7, tilt: 14, legR: { foot: [1, -0.6], h: 4.6, heel: 40 } }, { y: 13.1, z: 2.8, tilt: 3, legR: { foot: [1, 3.2], h: 4, heel: 0 } }, { go: 1.5, hold: 0.8, back: 1.9, rest: 0.9 }),
  grip: 1, load: 0.3,
  props: [...dumbbells(), ...step(4, 3.8, { w: 4.6, d: 4 })],
  view: { az: 62 },
})
