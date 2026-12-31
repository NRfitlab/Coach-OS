import { exercise, SUPINE, hold, link } from '../engine/kit'

export default exercise({
  name: 'Supine hamstring stretch with strap',
  label: 'Étirement des ischio-jambiers à la sangle',
  main: ['ischios'],
  help: ['mollets'],
  start: { ...SUPINE, z: 0, legL: { hip: 52, bend: 5, abd: 0, point: 0 }, arms: { hand: [0.7, 4.8, 1], elbow: [1, -0.4, -0.3], thumb: 'up' } },
  ...hold({ legL: { hip: 86, bend: 3, point: -8 }, arms: { hand: [0.7, 5.2, -0.8] } }),
  grip: 1,
  props: [link('handL', ['footL', 0.42, -0.45, 0.6], 'strap'), link('handR', ['footL', -0.42, -0.45, 0.6], 'strap'), link(['footL', 0.42, -0.45, 0.6], ['footL', -0.42, -0.45, 0.6], 'strap')],
  view: { az: 70 },
})
