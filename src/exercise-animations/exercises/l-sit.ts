import { block, dipBar, exercise, hold, ON_BARS } from '../engine/kit'

export default exercise({
  name: 'L-sit',
  label: 'Maintien en L (L-sit)',
  main: ['abdominaux', 'quadriceps'],
  help: ['triceps'],
  start: { y: 10.52, z: -0.3, tilt: 2, legs: { hip: 12, bend: 62, abd: 0, point: 30 }, arms: { ...ON_BARS, hand: [2.5, 9.1, 0.2] } },
  ...hold({ y: 10.5, z: -0.7, tilt: -8, neck: [6, 0, 0], shrug: -5, legs: { hip: 82, bend: 1, point: 40 } }, { go: 1.5, hold: 2.8 }),
  grip: 1,
  props: [2.5, -2.5].flatMap((x) => [dipBar(x), block(0.4, 9, 0.4, x, 4, 0, 'dark'), block(0.4, 9, 0.4, x, -4, 0, 'dark')]),
  view: { az: 62 },
})
