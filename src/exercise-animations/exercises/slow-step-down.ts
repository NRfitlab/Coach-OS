import { exercise, ON_HIPS, rep, step } from '../engine/kit'

export default exercise({
  name: 'Slow step-down',
  label: 'Descente de marche lente',
  main: ['quadriceps', 'fessiers'],
  help: ['mollets'],
  start: { x: 0.7, y: 12.3, z: -0.2, tilt: 2, legL: { foot: [0.9, 0], h: 3, yaw: 4 }, legR: { hip: 12, bend: 4, abd: 6, point: -4 }, arms: ON_HIPS },
  ...rep({ x: 0.8, y: 9.95, z: -0.9, tilt: 22, legR: { ankle: [1.3, 0.85, 1], knee: [0, 0, 1], point: -4 } }, { go: 3, hold: 0.4, back: 1.8, rest: 0.8 }),
  props: step(3, 0.3, { w: 2.8, d: 4, x: 1.5 }),
  view: { az: 26 },
})
