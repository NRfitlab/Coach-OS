import { exercise, KNEEL, bench, hold } from '../engine/kit'

export default exercise({
  name: 'Bench thoracic extension stretch',
  label: 'Étirement thoracique, coudes sur un banc',
  main: ['dorsaux', 'hautdos'],
  help: ['pectoraux'],
  start: { ...KNEEL, pin: ['shinL', 1.1, 0.55, 0], tilt: 66, neck: [0, 0, 0], legs: { hip: 66, bend: 90, point: 78 }, arms: { hand: [0.5, 6.4, 6.2], elbow: [1, -0.8, 0.2], palm: 'in' } },
  ...hold({ tilt: 92, bend: -30, neck: [0, 0, 0], legs: { hip: 104, bend: 102 }, arms: { hand: [0.5, 7, 5.6], elbow: [0.6, -0.4, 1], palm: 'in' } }),
  grip: 0.8,
  props: bench(4.3, 5, 8.5, 6),
  view: { az: 66 },
})
