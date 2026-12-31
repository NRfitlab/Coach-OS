import { exercise, LONG_SIT, sway } from '../engine/kit'

export default exercise({
  name: 'Patellar mobilization',
  label: 'Mobilisation de la rotule',
  main: ['quadriceps'],
  help: [],
  start: { ...LONG_SIT, tilt: 12, bend: 26, neck: [16, 0, 0], legs: { hip: 102, bend: 2, abd: 3, point: 12 }, legR: { foot: [1.6, 4.4], yaw: 8 }, armL: { hand: ['thighL', 0.75, -4.2, 0.95], elbow: [1, 0.4, -0.2], palm: 'down', fingers: [-0.35, -0.1, 1] }, armR: { hand: ['thighL', -0.75, -4.2, 0.95], elbow: [1, 0.4, -0.2], palm: 'down', fingers: [-0.35, -0.1, 1] } },
  ...sway({ armL: { hand: ['thighL', 0.45, -4.2, 1] }, armR: { hand: ['thighL', -1.05, -4.2, 0.9] } }, { armL: { hand: ['thighL', 1.05, -4.2, 0.9] }, armR: { hand: ['thighL', -0.45, -4.2, 1] } }, 1, 0.3),
  grip: 0.45,
  view: { az: 40, el: 18, on: ['thighL', 0, -4, 0.8], half: 3.6 },
})
