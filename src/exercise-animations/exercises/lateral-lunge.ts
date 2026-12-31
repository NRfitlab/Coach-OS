import { exercise, GOBLET, STAND, through, upright } from '../engine/kit'

export default exercise({
  name: 'Lateral lunge',
  label: 'Fente latérale',
  main: ['adducteurs', 'fessiers'],
  help: ['quadriceps'],
  start: { ...STAND, z: -0.6, x: 0, ...GOBLET },
  ...through({ y: 8, x: 2.6, z: -1.2, tilt: 14, legL: { foot: [6, 0], yaw: 10 } }, { y: 5.6, x: 4.2, z: -2.6, tilt: 36, legL: { foot: [6, 0], yaw: 10 }, legR: { foot: [1.3, 0], yaw: 4 } }),
  grip: -1,
  props: upright([0, -1, 0]),
  view: { az: 16 },
})
