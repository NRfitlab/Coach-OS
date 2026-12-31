import { exercise, HALF_KNEEL, ON_HIPS, hold } from '../engine/kit'

export default exercise({
  name: 'Kneeling hip flexor stretch',
  label: 'Étirement des fléchisseurs de hanche à genou',
  main: ['quadriceps'],
  help: [],
  start: { ...HALF_KNEEL, tilt: 8, armL: { hand: ['thighL', 0, -3.4, 1.05], elbow: [1, 0.2, -0.3] }, armR: ON_HIPS },
  ...hold({ pin: undefined, y: 4.6, z: 1.5, tilt: -8, bend: -4, legR: { ankle: [1.1, 0.6, -4.4], knee: [0, -0.4, 1], point: 78 } }),
  view: { az: 64 },
})
