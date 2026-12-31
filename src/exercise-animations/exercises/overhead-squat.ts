import { exercise, SQUAT, barbell, rep } from '../engine/kit'

export default exercise({
  name: 'Overhead squat',
  label: 'Squat par-dessus la tête',
  main: ['quadriceps'],
  help: ['deltoides', 'abdominaux', 'hautdos'],
  start: { ...SQUAT, legs: { foot: [2, 0], yaw: 22 }, arms: { reach: [4.6, 0.75], thumb: 'in' } },
  ...rep({ depth: 1.18, tilt: 22 }),
  grip: 1, load: 0.4,
  props: barbell(),
  view: { az: 50 },
})
