import { exercise, SIDE_LYING, hold } from '../engine/kit'

export default exercise({
  name: 'Side-lying quad stretch',
  label: 'Quadriceps en décubitus latéral',
  main: ['quadriceps'],
  help: [],
  start: { ...SIDE_LYING, side: -8, x: 0, z: 0, legR: { hip: 44, abd: 4, bend: 70 }, legL: { hip: -9, abd: -2, bend: 148, point: 58 }, armL: { hand: ['footL', 0, 0.45, 1.2], elbow: [0.5, 0, -1], thumb: 'in' } },
  ...hold({ legL: { hip: -15, abd: -2, bend: 150, point: 58 } }),
  grip: 0.5,
  view: { az: 14, el: 14 },
})
