import { exercise } from '../engine/kit'

export default exercise({
  name: 'World\'s greatest stretch',
  label: 'Meilleur étirement du monde',
  main: ['quadriceps', 'fessiers'],
  help: ['hautdos'],
  start: { y: 4.4, z: 0.6, tilt: 66, neck: [-4, 0, 0], legL: { foot: [2.2, 4.6], yaw: 6 }, legR: { foot: [1, -7.8], yaw: 0, heel: 62 }, armR: { hand: [1.2, 0.02, 5.6], elbow: [0.5, 0, -1], palm: 'down', fingers: 'fwd' }, armL: { hand: [0.6, 0.02, 5.6], elbow: [0.5, 0, -1], palm: 'down', fingers: 'fwd' } },
  rest: 0.5,
  steps: [{ to: { y: 4, tilt: 76, bend: 10, twist: -6, armL: { hand: [-0.3, 0.7, 4.8], elbow: [0.8, -0.8, 0.2], palm: 'down', fingers: [-1, 0, 0] } }, in: 1.2, hold: 0.7 }, { to: { twist: 28, turn: 4, neck: [0, 0, 12], armL: { hand: [6.2, 6.6, 5.2], elbow: [0, 0.2, -1], palm: 'down', fingers: 'fwd' } }, in: 1.1, via: true, ease: 'push' }, { to: { twist: 58, turn: 8, neck: [0, 0, 24], armL: { hand: [3.6, 12.1, 3.2], elbow: [0, 0.2, -1], palm: 'fwd', fingers: 'up' } }, in: 0.95, hold: 0.9, ease: 'land' }, { to: { twist: 28, turn: 4, neck: [0, 0, 12], armL: { hand: [6.2, 6.6, 5.2], elbow: [0, 0.2, -1], palm: 'down', fingers: 'fwd' } }, in: 0.7, via: true, ease: 'push' }, { in: 0.8, ease: 'land' }],
  grip: -0.7,
  view: { az: 50 },
})
