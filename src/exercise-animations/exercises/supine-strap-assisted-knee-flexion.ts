import { exercise, SUPINE, hold, link } from '../engine/kit'

export default exercise({
  name: 'Supine strap-assisted knee flexion',
  label: 'Flexion du genou allongé assistée à la sangle',
  main: ['quadriceps'],
  help: [],
  start: { ...SUPINE, z: 0, tilt: -88, legL: { hip: 46, bend: 62, abd: 0, point: 0 }, arms: { hand: [1.1, 4.6, 0.4], elbow: [1, -0.4, -0.3], thumb: 'up' } },
  ...hold({ legL: { hip: 82, bend: 128 }, arms: { hand: [1.1, 4.4, -0.9] } }),
  grip: 1,
  props: [link('handL', ['shinL', 0.45, -3.3, 0.35], 'strap'), link('handR', ['shinL', -0.45, -3.3, 0.35], 'strap'), link(['shinL', 0.45, -3.3, 0.35], ['shinL', -0.45, -3.3, 0.35], 'strap')],
  view: { az: 66, el: 10 },
})
