import { exercise, chair, lift, sit } from '../engine/kit'

export default exercise({
  name: 'Single-leg sit-to-stand',
  label: 'Assis-debout unipodal',
  main: ['quadriceps', 'fessiers'],
  help: ['ischios'],
  start: { ...sit(), tilt: 10, legL: { foot: [1, 2.8], yaw: 4 }, legR: { hip: 92, bend: 4, abd: 0, point: 0 }, arms: { up: 80, plane: 2, turn: -45, bend: 6 } },
  ...lift({ y: 9.2, z: 2.4, x: 0.6, tilt: 6, legR: { hip: 44, bend: 4, abd: 0, point: 0 } }, { go: 2.1, back: 2.9 }),
  props: chair(),
  view: { az: 50 },
})
