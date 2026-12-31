import { exercise, BAR_FRONT, SQUAT, barInFront, rep } from '../engine/kit'

export default exercise({
  name: 'Front squat',
  label: 'Squat avant',
  main: ['quadriceps'],
  help: ['fessiers', 'abdominaux', 'hautdos'],
  start: { ...SQUAT, arms: BAR_FRONT },
  ...rep({ depth: 1, tilt: 20 }),
  grip: 0.6, load: 0.7,
  props: barInFront(),
  view: { az: 50 },
})
