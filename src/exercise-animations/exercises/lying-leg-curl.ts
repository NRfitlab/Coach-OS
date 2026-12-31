import { exercise, PRONE, bench, handle, lift } from '../engine/kit'

export default exercise({
  name: 'Lying leg curl',
  label: 'Leg curl allongé',
  main: ['ischios'],
  help: [],
  start: { ...PRONE, on: 4.6, legs: { hip: 0, bend: 6, point: 30, abd: 0 }, arms: { hand: [1.7, 3.6, 7.2], elbow: [1, 0.3, 0.2], thumb: 'fwd' } },
  ...lift({ legs: { bend: 118 } }),
  grip: 1,
  props: [...bench(4.6, -3.6, 8, 3), handle(1, 'handL'), handle(1, 'handR'), { shape: 'cylinder', size: [0.45, 4.6], at: ['shinL', -1.45, -3.6, -0.95], material: 'pad' }],
  view: { az: 78 },
})
