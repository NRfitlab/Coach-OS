import { exercise, AT_SIDES, SQUAT, dumbbells, rep } from '../engine/kit'

export default exercise({
  name: 'Dumbbell squat',
  label: 'Squat aux haltères, bras le long du corps',
  main: ['quadriceps', 'fessiers'],
  help: ['ischios', 'avantbras'],
  start: { ...SQUAT, arms: { ...AT_SIDES, hang: [1.1] } },
  ...rep({ depth: 1.05, tilt: 34, arms: { hang: [1.35] } }),
  grip: 1, load: 0.4,
  props: dumbbells(),
})
