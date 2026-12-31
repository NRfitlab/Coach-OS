import { exercise, ON_HIPS, rep } from '../engine/kit'

export default exercise({
  name: 'Single-leg mini squat',
  label: 'Mini-squat unipodal',
  main: ['quadriceps', 'fessiers'],
  help: ['mollets'],
  start: { legL: { foot: [0.6, 0], yaw: 4 }, legR: { hip: 32, bend: 68, abd: 0, point: 10 }, arms: ON_HIPS },
  ...rep({ depth: 0.42, tilt: 20, legR: { hip: 64, bend: 100 } }),
})
