import { exercise, AT_SIDES, SPLIT, dumbbells, rep } from '../engine/kit'

export default exercise({
  name: 'Split squat',
  label: 'Fente statique (split squat)',
  main: ['quadriceps', 'fessiers'],
  help: [],
  start: { ...SPLIT, arms: AT_SIDES },
  ...rep({ y: 5.25, z: 0.1, tilt: 5, legR: { heel: 62 } }),
  grip: 1, load: 0.3,
  props: dumbbells(),
  view: { az: 62 },
})
