import { exercise, ON_HIPS, block, hold } from '../engine/kit'

export default exercise({
  name: 'Copenhagen plank',
  label: 'Gainage Copenhague',
  main: ['adducteurs', 'obliques'],
  help: ['abdominaux'],
  start: { x: 0, y: 3.2, z: 0, roll: 80, side: -10, legL: { ankle: [8.75, 4.75, 0.1], knee: [0, 0, 1], point: 10 }, legR: { hip: 0, abd: 1, bend: 4, point: 10 }, armR: { hand: [5, 0.4, 3], elbow: [0, -1, 0], thumb: 'up' }, armL: ON_HIPS },
  ...hold({ y: 4.6, roll: 84, side: 0, legR: { hip: 0, abd: -2, bend: 2, point: 10 } }),
  props: [block(3, 0.8, 6, 8.6, 0, 3.5), block(0.5, 3.5, 0.5, 8.6, 2.2, 0, 'steel'), block(0.5, 3.5, 0.5, 8.6, -2.2, 0, 'steel')],
  view: { az: 12 },
})
