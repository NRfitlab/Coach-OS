import { exercise, GOBLET, STAND, through, upright } from '../engine/kit'

export default exercise({
  name: 'Curtsy lunge',
  label: 'Fente révérence',
  main: ['fessiers'],
  help: ['quadriceps'],
  start: { ...STAND, z: -0.6, x: 0, ...GOBLET },
  ...through({ y: 8, x: 0.3, z: -1.6, tilt: 10, legR: { foot: [-1.9, -5.4], heel: 48, yaw: -10 } }, { y: 5.7, x: 0.5, z: -2.4, tilt: 20, legL: { foot: [1.3, 0], yaw: 8, knee: [0.25, 0, 1] }, legR: { foot: [-1.9, -5.4], heel: 58, yaw: -14, knee: [-0.5, -0.2, 1] } }),
  grip: -1,
  props: upright([0, -1, 0]),
  view: { az: 24 },
})
