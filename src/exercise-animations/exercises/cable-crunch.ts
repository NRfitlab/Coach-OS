import { exercise, KNEEL, block, cable, handle, lift } from '../engine/kit'

export default exercise({
  name: 'Cable crunch',
  label: 'Crunch à la poulie',
  main: ['abdominaux'],
  help: [],
  start: { ...KNEEL, tilt: 14, legs: { hip: 14, abd: 0, rot: 0, bend: 90, point: 78 }, arms: { hand: ['head', 1.2, 2.6, 0.4], elbow: [0.6, -0.3, 1], thumb: 'in' } },
  ...lift({ tilt: 50, bend: 70, legs: { hip: 66, bend: 106 } }),
  grip: 1,
  props: [...cable([0, 19, 9.6]).slice(0, 2), { ...block(0.9, 21, 0.7, 0, 10.8, 0, 'dark'), background: true }, handle(3.4)],
  view: { az: 66 },
})
