import { exercise, block, dipBar, ON_BARS, rep } from '../engine/kit'

export default exercise({
  name: 'Parallel bar dip',
  label: 'Dips aux barres parallèles',
  main: ['pectoraux', 'triceps'],
  help: ['deltoides'],
  start: { y: 10.55, z: -0.2, tilt: 8, legs: { hip: 8, bend: 70, abd: 1, point: 30 }, arms: ON_BARS },
  ...rep({ y: 7.85, z: -0.7, tilt: 26 }, { go: 1.9, hold: 0.4, back: 1.4 }),
  grip: 1,
  props: [2.5, -2.5].flatMap((x) => [dipBar(x, 9, 0), block(0.4, 9, 0.4, x, 4, 0, 'dark'), block(0.4, 9, 0.4, x, -4, 0, 'dark')]),
  view: { az: 58 },
})
