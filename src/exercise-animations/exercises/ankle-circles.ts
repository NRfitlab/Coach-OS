import { exercise, chair, circle, sit } from '../engine/kit'

export default exercise({
  name: 'Ankle circles',
  label: 'Cercles de cheville',
  main: ['mollets'],
  help: [],
  start: { ...sit(), legL: { hip: 96, bend: 30, abd: 2, point: 34, invert: 0 } },
  ...circle((c, s) => ({ legL: { point: 12 + 22 * c, invert: 20 * s } }), 2.8),
  props: chair(),
  view: { az: 46, on: ['shinL', 0, -2.6, 0.4], half: 3.6 },
})
