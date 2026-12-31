import { exercise, KNEEL, hold } from '../engine/kit'

export default exercise({
  name: 'Kneeling toe stretch',
  label: 'Étirement des orteils à genoux',
  main: [],
  help: [],
  start: { ...KNEEL, tilt: 4, pin: undefined, y: 5.15, z: 0, legs: { ankle: [1.1, 1.8, -4.1], knee: [0, -1, 0.6], point: -12 }, arms: { hand: ['thighL', 0.25, -1.9, 1.45], elbow: [1, 0, -0.7] } },
  ...hold({ y: 3, z: -2.9, tilt: 4, legs: { ankle: [1.1, 1.6, -4], knee: [0, 0, 1], point: -22 }, arms: { hand: ['thighL', 0.1, -2.7, 1.5], elbow: [1, 0, -0.6] } }),
  view: { az: 66 },
})
