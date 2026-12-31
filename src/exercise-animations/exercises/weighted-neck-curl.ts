import { bench, exercise, lift, ON_BENCH } from '../engine/kit'

export default exercise({
  name: 'Weighted neck curl',
  label: 'Flexion du cou lestée',
  main: ['hautdos'],
  help: [],
  start: { ...ON_BENCH, neck: [-2, 0, 0], chin: 0, arms: { hand: ['head', 0.8, 1.1, 1.62], elbow: [1, 0.2, 0.5], palm: 'down', fingers: [-1, 0, -0.35] } },
  ...lift({ neck: [40, 0, 0], chin: -0.15 }, { go: 1.6, hold: 0.7, back: 2.3 }),
  props: [...bench(4.3, -5.1), { shape: 'cylinder', size: [1.1, 0.26], at: ['head', 0, 1.15, 1.3], rotate: [0, 90, 0], material: 'dark' }],
  view: { az: 74, on: ['chest', 0, 1.6, 0.4], half: 5.6 },
})
