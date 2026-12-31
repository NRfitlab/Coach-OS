import { exercise, AT_SIDES, STAND, dumbbells, through } from '../engine/kit'

export default exercise({
  name: 'Reverse lunge',
  label: 'Fente arrière',
  main: ['quadriceps', 'fessiers'],
  help: ['ischios'],
  start: { ...STAND, z: 0, arms: AT_SIDES },
  ...through({ y: 7.9, z: -1.6, tilt: 6, legR: { foot: [1.1, -8.2], heel: 48, yaw: 0 } }, { y: 5.25, z: -2.2, tilt: 10, legL: { foot: [1.2, 0], yaw: 4 }, legR: { foot: [1.1, -8.2], yaw: 0, heel: 60 } }),
  grip: 1, load: 0.3,
  props: dumbbells(),
  view: { az: 62 },
})
