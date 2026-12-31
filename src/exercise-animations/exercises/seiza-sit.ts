import { exercise, KNEEL, hold } from '../engine/kit'

export default exercise({
  name: 'Seiza sit',
  label: 'Assis sur les talons (seiza)',
  main: ['quadriceps'],
  help: ['mollets'],
  start: { ...KNEEL, arms: { hand: ['thighL', 0.25, -1.9, 1.45], elbow: [1, 0, -0.7] } },
  ...hold({ pin: ['shinL', 1.1, 0.55, 0], tilt: 2, legs: { hip: 66, bend: 154 }, arms: { hand: ['thighL', 0.1, -2.7, 1.5], elbow: [1, 0, -0.6] } }),
  view: { az: 56 },
})
