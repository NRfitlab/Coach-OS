import { exercise, RELAX, STAND, hold, wall } from '../engine/kit'

export default exercise({
  name: 'Wall lat stretch',
  label: 'Étirement du grand dorsal au mur',
  main: ['dorsaux'],
  help: ['hautdos'],
  start: { ...STAND, z: 0, tilt: 8, armL: { hand: [1.9, 18, 4.6], elbow: [1, -0.4, 0], palm: 'fwd', fingers: 'up' }, armR: RELAX },
  ...hold({ y: 8.6, z: -2.5, tilt: 52, bend: -8, armL: { hand: [1.9, 15.4, 4.7], elbow: [1, -0.4, 0], palm: 'fwd', fingers: 'up' } }),
  grip: -1,
  props: wall(4.95, 8),
  view: { az: 72 },
})
