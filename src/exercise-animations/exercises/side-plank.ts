import { exercise, ON_HIPS, hold } from '../engine/kit'

export default exercise({
  name: 'Side plank',
  label: 'Gainage latéral',
  main: ['obliques'],
  help: ['abdominaux', 'fessiers'],
  start: { x: 0, y: 2.2, z: 0, roll: 74, side: -18, legR: { hip: 0, abd: -14, bend: 2, point: 0 }, legL: { hip: 0, abd: 4, bend: 2, point: 0 }, armR: { hand: [5, 0.4, 3], elbow: [0, -1, 0], thumb: 'up' }, armL: ON_HIPS },
  ...hold({ y: 3.75, roll: 78, side: 0, legR: { hip: 0, abd: 0, bend: 2, point: 0 }, legL: { hip: 0, abd: -9, bend: 2, point: 0 } }),
  view: { az: 12 },
})
