import { exercise, PRONE, hold, link } from '../engine/kit'

export default exercise({
  name: 'Prone quad stretch with strap',
  label: 'Quadriceps sur le ventre à la sangle',
  main: ['quadriceps'],
  help: [],
  start: { ...PRONE, legL: { hip: 0, bend: 84, abd: 0, point: 0 }, armL: { hand: [1.7, 3.2, 4.4], elbow: [1, 0.6, 0.2], thumb: 'fwd' } },
  ...hold({ legL: { hip: 0, bend: 126, abd: 0, point: 20 }, armL: { hand: [1.8, 3, 5.6], elbow: [1, 0.6, 0.2] } }),
  grip: 0.8,
  props: [link('handL', ['shinL', 0.3, -3.9, -0.3], 'strap'), link(['shinL', 0.45, -3.9, 0.3], ['shinL', -0.45, -3.9, 0.3], 'strap'), link(['shinL', 0.45, -3.9, 0.3], ['shinL', 0.3, -3.9, -0.3], 'strap')],
  view: { az: 66, el: 10 },
})
