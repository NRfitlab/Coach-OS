import { exercise, block, dipBar, link, ON_BARS, pad, rep } from '../engine/kit'

export default exercise({
  name: 'Assisted dip',
  label: 'Dips assistés',
  main: ['pectoraux', 'triceps'],
  help: ['deltoides'],
  start: { y: 10.5, z: -0.1, tilt: 4, legs: { hip: 6, bend: 96, abd: 0, point: 50 }, arms: ON_BARS },
  ...rep({ y: 7.85, z: -0.55, tilt: 18, legs: { hip: 20, bend: 98 } }, { rest: 0.8, go: 2.3, hold: 0.4, back: 1.8 }),
  grip: 1,
  props: [...[2.5, -2.5].flatMap((x) => [dipBar(x, 5, 1.6), block(0.4, 9, 0.4, x, 3.9, 0, 'dark')]), pad(['shinL', 0, 0, 0], [3.4, 0.5, 3], [-1.4, -1.4, 0.75], [90, 0, 0]), { ...block(0.7, 19, 0.7, 0, 4.4, 0, 'dark'), background: true }, block(5.4, 0.4, 0.5, 0, 3.9, 8.9, 'dark'), link(['shinL', -1.4, -1.4, 0.9], [0, 0.4, 4.2], 'steel', 0.12)],
  view: { az: 58 },
})
