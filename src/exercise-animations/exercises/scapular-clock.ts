import { exercise, RELAX, STAND, wall } from '../engine/kit'

export default exercise({
  name: 'Scapular clock',
  label: 'Horloge scapulaire',
  main: ['hautdos'],
  help: ['deltoides'],
  start: { ...STAND, z: 0, armR: { hand: [2.2, 13.6, 5.5], elbow: [1, -0.3, 0], palm: 'fwd', fingers: 'up' }, armL: RELAX, tilt: 4 },
  rest: 0.3,
  steps: [{ to: { shrug: 14, protract: 2 }, in: 0.9, hold: 0.4 }, { to: { shrug: 2, protract: -14, z: 0.6 }, in: 0.9, hold: 0.4 }, { to: { shrug: -9, protract: 2 }, in: 0.9, hold: 0.4 }, { to: { shrug: 2, protract: 16, z: -0.6 }, in: 0.9, hold: 0.4 }, { in: 0.8 }],
  grip: -1,
  props: wall(5.7, 8),
  view: { az: -138, on: ['chest', 0, -0.6, 0], half: 5.4 },
})
