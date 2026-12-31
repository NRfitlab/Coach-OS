import { exercise, BAR_FRONT, STAND, barInFront, through } from '../engine/kit'

export default exercise({
  name: 'Front-rack lunge',
  label: 'Fente avec barre en position rack',
  main: ['quadriceps', 'fessiers'],
  help: ['abdominaux'],
  start: { ...STAND, z: 0, arms: BAR_FRONT },
  ...through({ y: 7.9, z: 2, tilt: 3, legL: { foot: [1.2, 6.4], yaw: 4 }, legR: { foot: [1.1, -1.4], yaw: 0, heel: 44 } }, { y: 5.25, z: 2.6, tilt: 4, legL: { foot: [1.2, 6.4], yaw: 4 }, legR: { foot: [1.1, -1.4], yaw: 0, heel: 60 } }),
  grip: 0.6, load: 0.5,
  props: barInFront(),
  view: { az: 54 },
})
