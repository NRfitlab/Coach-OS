import { exercise, STAND, barbell, rep } from '../engine/kit'

export default exercise({
  name: 'Stiff-leg deadlift',
  label: 'Soulevé de terre jambes tendues',
  main: ['ischios'],
  help: ['fessiers', 'erecteurs'],
  start: { ...STAND, legs: { foot: [1.1, 0], yaw: 6 }, arms: { hang: [2.2, 1.85], thumb: 'in' } },
  ...rep({ y: 8.95, tilt: 92, arms: { hang: [2.2, 1.5] } }),
  grip: 1, load: 0.5,
  props: barbell(),
  view: { az: 62 },
})
