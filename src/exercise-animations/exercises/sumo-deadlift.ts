import { exercise, barbell, lift } from '../engine/kit'

export default exercise({
  name: 'Sumo deadlift',
  label: 'Soulevé de terre sumo',
  main: ['fessiers', 'adducteurs', 'quadriceps'],
  help: ['ischios', 'erecteurs'],
  start: { y: 5.6, bar: 2.25, tilt: 42, legs: { foot: [3.5, 0], yaw: 40 }, arms: { hang: [1.3, 1.45], thumb: 'in' } },
  ...lift({ depth: 0, tilt: 0, arms: { hang: [1.3, 1.95] } }),
  grip: 1, load: 0.8,
  props: barbell(),
  view: { az: 40 },
})
