import { exercise, barbell, block, lift } from '../engine/kit'

export default exercise({
  name: 'Deficit deadlift',
  label: 'Soulevé de terre en déficit',
  main: ['fessiers', 'ischios', 'erecteurs'],
  help: ['quadriceps'],
  start: { y: 7.0, bar: 2.25, tilt: 60, legs: { foot: [1.1, 0], h: 1, yaw: 8 }, arms: { hang: [2.2, 1.7], thumb: 'in' } },
  ...lift({ depth: 0, tilt: 0, arms: { hang: [2.2, 1.9] } }),
  grip: 1, load: 0.8,
  props: [...barbell(), block(6, 1, 4.4, 0, 0.5, 0, 'wood')],
  view: { az: 58 },
})
