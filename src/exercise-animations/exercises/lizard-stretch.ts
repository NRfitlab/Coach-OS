import { exercise, hold } from '../engine/kit'

export default exercise({
  name: 'Lizard stretch',
  label: 'Lézard',
  main: ['quadriceps', 'adducteurs'],
  help: ['fessiers', 'ischios'],
  start: { y: 5.4, z: 0.4, tilt: 58, neck: [-4, 0, 0], legL: { foot: [2.2, 4.6], yaw: 10 }, legR: { foot: [1, -7.8], yaw: 0, heel: 58 }, armL: { hand: [0.7, 0.02, 5.4], elbow: [0.4, 0, -1], palm: 'down', fingers: 'fwd' }, armR: { hand: [1.8, 0.02, 5.4], elbow: [0.4, 0, -1], palm: 'down', fingers: 'fwd' } },
  ...hold({ y: 3.5, z: 1, tilt: 68, legR: { ankle: [1, 0.75, -7.2], knee: [0, -1, 0.1], point: 108 }, armL: { hand: [0.7, 0.3, 6.6], elbow: [0.4, -0.7, -0.6], palm: 'down', fingers: 'fwd' }, armR: { hand: [1.8, 0.3, 6.6], elbow: [0.4, -0.7, -0.6], palm: 'down', fingers: 'fwd' } }),
  grip: -0.7,
  view: { az: 56 },
})
