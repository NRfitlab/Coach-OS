import { exercise, SQUAT, kettlebells, rep } from '../engine/kit'

export default exercise({
  name: 'Sumo squat',
  label: 'Squat sumo',
  main: ['adducteurs', 'fessiers'],
  help: ['quadriceps'],
  start: { ...SQUAT, legs: { foot: [3.1, 0], yaw: 42 }, arms: { hand: ['chest', 0.45, -4.14, 3.05], elbow: [1, 0, -0.5], thumb: 'in' } },
  ...rep({ depth: 0.82, tilt: 18, arms: { hand: ['chest', 0.45, -3.8, 3.8] } }),
  grip: 1, load: 0.3,
  props: kettlebells(['hands'], 1),
  view: { az: 26 },
})
