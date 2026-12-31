import { exercise, AT_SIDES, block, dumbbells, rep } from '../engine/kit'

export default exercise({
  name: 'Bulgarian split squat',
  label: 'Squat bulgare',
  main: ['quadriceps', 'fessiers'],
  help: ['adducteurs'],
  start: { y: 8.7, z: 0, tilt: 6, legL: { foot: [1, 1.6], yaw: 3 }, legR: { foot: [1, -8.4], h: 4.75, heel: 160, yaw: 0, knee: [0, -1, 0.7] }, arms: AT_SIDES },
  ...rep({ y: 5.5, z: -0.9, tilt: 18 }),
  grip: 1, load: 0.3,
  props: [...dumbbells(), block(6, 0.8, 2.6, 0, -6.3, 3.6), block(0.5, 3.6, 0.5, 2.2, -6.3, 0, 'steel'), block(0.5, 3.6, 0.5, -2.2, -6.3, 0, 'steel')],
  view: { az: 64 },
})
