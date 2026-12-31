import { exercise, STAND, barbell, rep } from '../engine/kit'

export default exercise({
  name: 'Romanian deadlift',
  label: 'Soulevé de terre roumain',
  main: ['ischios', 'fessiers'],
  help: ['erecteurs'],
  start: { ...STAND, legs: { foot: [1.2, 0], yaw: 6 }, arms: { hang: [2.2, 1.85], thumb: 'in' } },
  ...rep({ y: 8.2, tilt: 74, arms: { hang: [2.2, 1.6] } }),
  grip: 1, load: 0.6,
  props: barbell(),
  view: { az: 62 },
})
