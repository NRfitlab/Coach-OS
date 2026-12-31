import { exercise, LONG_SIT, lift, link, roller } from '../engine/kit'

export default exercise({
  name: 'Banded ankle dorsiflexion',
  label: 'Flexion dorsale de cheville à la bande',
  main: ['mollets'],
  help: [],
  start: { ...LONG_SIT, legL: { point: 30 } },
  ...lift({ legL: { point: -16 } }, { hold: 0.9 }),
  props: [link(['footL', 0, -0.35, 1.15], [1.2, 0.8, 16]), roller(5.6, 0.55, 1, 1.6)].flat(),
  view: { az: 60, on: ['shinL', 0, -2.9, 0], half: 4.4 },
})
