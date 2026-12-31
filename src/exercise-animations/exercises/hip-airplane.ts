import { exercise, ON_HIPS, sway } from '../engine/kit'

export default exercise({
  name: 'Hip airplane',
  label: 'Avion de hanche',
  main: ['fessiers'],
  help: ['ischios'],
  start: { y: 8.6, tilt: 58, legL: { foot: [0.4, 0], yaw: 4 }, legR: { hip: -8, bend: 14, abd: 0, point: 20 }, arms: ON_HIPS },
  ...sway({ roll: 0, turn: 34, tilt: 58, y: 8.6 }, { turn: -24, tilt: 60, y: 8.6 }, 1.9, 0.5),
  view: { az: 42 },
})
