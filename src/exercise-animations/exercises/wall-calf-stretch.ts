import { exercise, hold, wall } from '../engine/kit'

export default exercise({
  name: 'Wall calf stretch',
  label: 'Étirement du mollet au mur, genou tendu',
  main: ['mollets'],
  help: [],
  start: { y: 8.7, z: -0.6, tilt: 14, legL: { foot: [1, 2.2], yaw: 0 }, legR: { foot: [1, -3.8], yaw: 0 }, arms: { hand: [1.9, 13.2, 5.35], elbow: [0.6, -1, -0.3], palm: 'fwd', fingers: 'up' } },
  ...hold({ y: 8.25, z: 0.9, tilt: 14 }),
  grip: -1,
  props: wall(5.55, 7),
  view: { az: 76 },
})
