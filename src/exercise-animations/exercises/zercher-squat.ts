import { exercise, SQUAT, barbell, rep } from '../engine/kit'

export default exercise({
  name: 'Zercher squat',
  label: 'Squat Zercher',
  main: ['quadriceps', 'fessiers'],
  help: ['abdominaux', 'biceps'],
  start: { ...SQUAT, tilt: 6, arms: { up: 42, plane: 6, turn: -14, bend: 98 } },
  ...rep({ depth: 0.98, tilt: 35, arms: { up: 62, plane: 6, turn: -14, bend: 98 } }),
  grip: 0.8, load: 0.6,
  props: barbell('elbows'),
  view: { az: 50 },
})
