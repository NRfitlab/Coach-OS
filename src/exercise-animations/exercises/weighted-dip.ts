import { exercise, block, dipBar, link, ON_BARS, rep } from '../engine/kit'

export default exercise({
  name: 'Weighted dip',
  label: 'Dips lestés',
  main: ['pectoraux', 'triceps'],
  help: ['deltoides'],
  start: { y: 10.6, z: -0.4, tilt: 14, neck: [-4, 0, 0], legs: { hip: 28, bend: 88, abd: 5, point: 34 }, arms: ON_BARS },
  ...rep({ y: 7.95, z: -1.15, tilt: 38, neck: [-14, 0, 0], legs: { hip: 48, bend: 100 } }, { rest: 1, go: 2.5, hold: 0.5, back: 1.8 }),
  grip: 1,
  props: [...[2.5, -2.5].flatMap((x) => [dipBar(x, 9, 0), block(0.4, 9, 0.4, x, 4, 0, 'dark'), block(0.4, 9, 0.4, x, -4, 0, 'dark')]), link(['pelvis', 0.9, 0.1, 1.15], ['pelvis', 0, -2.6, 2.6], 'steel', 0.07), link(['pelvis', -0.9, 0.1, 1.15], ['pelvis', 0, -2.6, 2.6], 'steel', 0.07), { shape: 'cylinder', size: [1.35, 0.4], at: ['pelvis', 0, -3.6, 2.9], rotate: [0, 90, 0], material: 'dark' }],
  view: { az: 40 },
})
