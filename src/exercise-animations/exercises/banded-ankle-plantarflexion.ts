import { exercise, LONG_SIT, lift, link } from '../engine/kit'

export default exercise({
  name: 'Banded ankle plantarflexion',
  label: 'Flexion plantaire de cheville à la bande',
  main: ['mollets'],
  help: [],
  start: { ...LONG_SIT, tilt: -4, legs: { hip: 86, bend: 3, abd: 3 }, legL: { point: -14 }, arms: { hand: [0.7, 4, 3.6], elbow: [0.8, -0.8, -0.6], thumb: 'up' } },
  ...lift({ legL: { point: 38 } }, { hold: 0.9 }),
  grip: 1,
  props: [link('handL', ['footL', 0.42, -0.4, 1.2]), link('handR', ['footL', -0.42, -0.4, 1.2]), link(['footL', 0.42, -0.4, 1.2], ['footL', -0.42, -0.4, 1.2])],
  view: { az: 58, el: 10 },
})
