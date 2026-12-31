import { exercise, LONG_SIT, lift, link } from '../engine/kit'

export default exercise({
  name: 'Banded ankle eversion',
  label: 'Éversion de cheville à la bande',
  main: ['mollets'],
  help: [],
  start: { ...LONG_SIT, legL: { point: 8, invert: 16 } },
  ...lift({ legL: { point: 8, invert: -22 } }, { hold: 0.9 }),
  props: [link(['footL', -0.1, -0.35, 1.2], [-8, 0.8, 9])],
  view: { az: 18, el: 12, on: ['shinL', 0, -3.2, 0], half: 3.8 },
})
