import { exercise, STAND, through } from '../engine/kit'

export default exercise({
  name: 'Lunge with overhead reach',
  label: 'Fente avec bras en l’air',
  main: ['quadriceps'],
  help: ['obliques', 'dorsaux'],
  start: { ...STAND, z: -0.4 },
  ...through({ y: 7.8, z: 1.8, tilt: 3, legL: { foot: [1.2, 6], yaw: 4 }, legR: { foot: [1.1, -1.6], yaw: 0, heel: 44 }, arms: { up: 100, plane: 20, bend: 10 } }, { y: 5.4, z: 2.4, tilt: 2, side: -16, legL: { foot: [1.2, 6], yaw: 4 }, legR: { foot: [1.1, -1.6], yaw: 0, heel: 60 }, arms: { up: 172, plane: 30, bend: 6 } }, { go: 2.4, hold: 1.4, back: 2.2 }),
  view: { az: 46 },
})
