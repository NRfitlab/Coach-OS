import { exercise, ON_HIPS, hold, wall } from '../engine/kit'

export default exercise({
  name: 'Couch stretch',
  label: 'Étirement du canapé',
  main: ['quadriceps'],
  help: [],
  start: { y: 4.3, z: 1.4, tilt: 34, neck: [-6, 0, 0], legL: { foot: [1.2, 4.7], yaw: 2 }, legR: { ankle: [1.1, 4.7, -1.15], knee: [0, -1, 0.2], point: 84 }, armL: { hand: ['thighL', 0.35, -3.7, 0.85], elbow: [1, 0.2, -0.3], palm: 'down', fingers: [-0.7, -0.1, 0.7] }, armR: { hand: ['thighL', 0.45, -3.3, 1.15], elbow: [1, 0, 0], palm: 'down', fingers: [-0.7, -0.1, 0.7] } },
  ...hold({ y: 4.7, z: 0.95, tilt: 0, bend: -2, neck: undefined, armR: { ...ON_HIPS } }),
  props: wall(-1.75, 8),
  view: { az: 66 },
})
