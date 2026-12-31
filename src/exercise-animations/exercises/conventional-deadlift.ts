import { exercise, barbell, lift } from '../engine/kit'

export default exercise({
  name: 'Conventional deadlift',
  label: 'Soulevé de terre classique',
  main: ['fessiers', 'ischios', 'erecteurs'],
  help: ['quadriceps', 'hautdos', 'avantbras'],
  start: { y: 6.1, bar: 2.25, tilt: 55, legs: { foot: [1.1, 0], yaw: 8 }, arms: { hang: [2.2, 1.7], thumb: 'in' } },
  ...lift({ depth: 0, tilt: 0, arms: { hang: [2.2, 1.9] } }),
  grip: 1, load: 0.8,
  props: barbell(),
  view: { az: 58 },
})
