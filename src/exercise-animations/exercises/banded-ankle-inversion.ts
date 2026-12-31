import { exercise, LONG_SIT, lift, link } from '../engine/kit'

export default exercise({
  name: 'Banded ankle inversion',
  label: 'Inversion de cheville à la bande',
  main: ['mollets'],
  help: [],
  start: { ...LONG_SIT, legL: { point: 8, invert: -14 } },
  ...lift({ legL: { point: 8, invert: 26 } }, { hold: 0.9 }),
  props: [link(['footL', 0.1, -0.35, 1.2], [9, 0.8, 9])],
  view: { az: 22, el: 12, on: ['shinL', 0, -3.2, 0], half: 3.8 },
})
