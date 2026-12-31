import { exercise } from '../engine/kit'

export default exercise({
  name: 'Spiderman lunge with rotation',
  label: 'Fente araignée avec rotation',
  main: ['quadriceps', 'adducteurs'],
  help: ['hautdos', 'fessiers', 'obliques'],
  start: { y: 4.5, z: 0.6, tilt: 66, neck: [-4, 0, 0], legL: { foot: [2, 4.6], yaw: 6 }, legR: { foot: [1, -7.8], yaw: 0, heel: 62 }, armR: { hand: [0.5, 0.02, 5.4], elbow: [0.5, 0, -1], palm: 'down', fingers: 'fwd' }, armL: { hand: [0.7, 0.02, 5.6], elbow: [0.5, 0, -1], palm: 'down', fingers: 'fwd' } },
  rest: 0.9, steps: [{ to: { twist: 28, turn: 4, neck: [0, 0, 12], armL: { hand: [6.2, 6.6, 5.2], elbow: [0, 0.2, -1], palm: 'down', fingers: 'fwd' } }, in: 0.75, via: true, ease: 'push' }, { to: { twist: 58, turn: 8, neck: [0, 0, 24], armL: { hand: [3.6, 12.2, 3.4], elbow: [0, 0.2, -1], palm: 'fwd', fingers: 'up' } }, in: 0.75, hold: 0.9, ease: 'land' }, { to: { twist: 28, turn: 4, neck: [0, 0, 12], armL: { hand: [6.2, 6.6, 5.2], elbow: [0, 0.2, -1], palm: 'down', fingers: 'fwd' } }, in: 0.75, via: true, ease: 'push' }, { in: 0.8, ease: 'land' }],
  grip: -0.7,
  view: { az: 52 },
})
