import { exercise, LONG_SIT, hold, link } from '../engine/kit'

export default exercise({
  name: 'Seated calf stretch with strap',
  label: 'Mollet assis à la sangle, genou tendu',
  main: ['mollets'],
  help: ['ischios'],
  start: { ...LONG_SIT, tilt: -8, legs: { hip: 82, bend: 3, abd: 3 }, legL: { point: 22 }, legR: { ankle: [-0.1, 0.6, 3.3], knee: [1, 0.1, 0.2], point: 20 }, arms: { hand: [0.8, 4.2, 4.2], elbow: [0.8, -0.8, -0.4], thumb: 'up' } },
  ...hold({ tilt: 6, legL: { hip: 96, point: -20 }, arms: { hand: [0.8, 3.8, 4.4] } }),
  grip: 1,
  props: [link('handL', ['footL', 0.42, -0.4, 1.2], 'strap'), link('handR', ['footL', -0.42, -0.4, 1.2], 'strap'), link(['footL', 0.42, -0.4, 1.2], ['footL', -0.42, -0.4, 1.2], 'strap')],
  view: { az: 56, el: 10 },
})
