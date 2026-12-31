import { exercise, barbell, lift } from '../engine/kit'

export default exercise({
  name: 'Pendlay row',
  label: 'Rowing Pendlay',
  main: ['hautdos', 'dorsaux'],
  help: ['erecteurs', 'biceps'],
  start: { y: 7.6, tilt: 84, bar: 2.25, legs: { foot: [1.4, 0], yaw: 8 }, arms: { hang: [2.6, 2.7], thumb: 'in' } },
  ...lift({ tilt: 82, arms: { hand: ['thorax', 2.6, 1.3, 2.3], elbow: [0.7, 1, -0.1], thumb: 'in' } }, { go: 0.9, hold: 0.3, back: 1.1 }),
  grip: 1, load: 0.4,
  props: barbell(),
  view: { az: 58 },
})
