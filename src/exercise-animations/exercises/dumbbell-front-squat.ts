import { exercise, SQUAT, dumbbells, rep } from '../engine/kit'

export default exercise({
  name: 'Dumbbell front squat',
  label: 'Squat avant aux haltères',
  main: ['quadriceps', 'fessiers'],
  help: ['abdominaux', 'hautdos'],
  start: { ...SQUAT, arms: { hand: ['chest', 1.85, 1.75, 2.6], elbow: [0.4, -1, 0.5], thumb: 'back' } },
  ...rep({ depth: 1, tilt: 22 }),
  grip: 1, load: 0.35,
  props: dumbbells(),
})
