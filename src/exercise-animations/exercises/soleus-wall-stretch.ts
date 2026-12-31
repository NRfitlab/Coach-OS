import { exercise, hold, wall } from '../engine/kit'

export default exercise({
  name: 'Soleus wall stretch',
  label: 'Étirement du soléaire au mur, genou fléchi',
  main: ['mollets'],
  help: [],
  start: { y: 8.7, z: -0.3, tilt: 9, legL: { foot: [1, 1.9], yaw: 0 }, legR: { foot: [1, -1.3], yaw: 0 }, arms: { hand: [1.9, 13, 4.95], elbow: [0.6, -1, -0.3], palm: 'fwd', fingers: 'up' } },
  ...hold({ y: 7.3, z: -0.1, tilt: 9 }),
  grip: -1,
  props: wall(5.15, 7),
  view: { az: 76 },
})
