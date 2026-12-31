import { exercise, PRONE, barbell, bench, lift } from '../engine/kit'

export default exercise({
  name: 'Seal row',
  label: 'Rowing phoque',
  main: ['hautdos', 'dorsaux'],
  help: ['biceps', 'deltoides'],
  start: { ...PRONE, on: 7.2, legs: { hip: 0, bend: 0, point: 60, abd: 0 }, arms: { hang: [2.6, 4.6], thumb: 'in' } },
  ...lift({ arms: { hand: [2.6, 6.2, 3.6], elbow: [0.8, 1, -0.3], thumb: 'in' } }),
  grip: 1,
  props: [...barbell('hands', { plate: 1.7 }), ...bench(7.2, -5.2, 5.6, 2.6)],
  view: { az: 58 },
})
