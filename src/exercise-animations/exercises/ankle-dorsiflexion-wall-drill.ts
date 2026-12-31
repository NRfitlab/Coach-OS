import { exercise, lift, wall } from '../engine/kit'

export default exercise({
  name: 'Ankle dorsiflexion wall drill',
  label: 'Genou au mur (dorsiflexion de cheville)',
  main: ['mollets'],
  help: [],
  start: { y: 8.5, z: -1.3, tilt: 10, legL: { foot: [1, 0.7], yaw: 0 }, legR: { foot: [1.1, -3.4], yaw: 4, heel: 26 }, arms: { hand: [1.9, 13, 4.75], elbow: [0.6, -1, -0.3], palm: 'fwd', fingers: 'up' } },
  ...lift({ y: 7.6, z: 0.2, tilt: 7 }, { hold: 0.8 }),
  grip: -1,
  props: wall(4.95, 7),
  view: { az: 76 },
})
