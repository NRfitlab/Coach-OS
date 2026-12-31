import { exercise, rep, step } from '../engine/kit'

export default exercise({
  name: 'Single-leg box squat',
  label: 'Squat unipodal au box',
  main: ['quadriceps', 'fessiers'],
  help: ['ischios', 'abdominaux'],
  start: { legL: { foot: [0.7, 0], yaw: 6 }, legR: { hip: 22, bend: 6, point: 0, abd: 0 }, arms: { up: 70, plane: 2, turn: -45, bend: 6 } },
  ...rep({ depth: 0.8, tilt: 42, legR: { hip: 122, bend: 6 }, arms: { up: 122 } }, { hold: 1.1 }),
  props: step(4.45, -4.6, { w: 4.6, d: 4 }),
  view: { az: 50 },
})
