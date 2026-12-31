import { bench, exercise, PRONE, rep } from '../engine/kit'

export default exercise({
  name: 'Weighted neck extension',
  label: 'Extension du cou lestée',
  main: ['hautdos'],
  help: [],
  start: { ...PRONE, on: 4.3, neck: [2, 0, 0], legs: { hip: 0, bend: 0, point: 72, abd: 0 }, arms: { hand: ['head', 0.8, 0.75, -1.4], elbow: [1, 0, 0.3], palm: 'down', fingers: [-1, 0, 0.35] } },
  ...rep({ neck: [42, 0, 0], chin: -0.1 }, { rest: 0.8, go: 2.2, hold: 0.4, back: 1.8 }),
  props: [...bench(4.3, -7, 5), { shape: 'cylinder', size: [1.1, 0.26], at: ['head', 0, 0.75, -1.08], rotate: [0, 90, 0], material: 'dark' }],
  view: { az: 74, on: ['chest', 0, 1.6, 0.4], half: 5.6 },
})
