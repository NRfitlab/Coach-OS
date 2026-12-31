import { exercise, block, dumbbells, pad, rep } from '../engine/kit'

export default exercise({
  name: 'Incline dumbbell press',
  label: 'Développé incliné aux haltères',
  main: ['pectoraux', 'deltoides'],
  help: ['triceps'],
  start: { y: 5.3, z: 0, tilt: -52, neck: [8, 0, 0], legs: { foot: [2.2, 3.8], yaw: 14 }, arms: { hand: [1.7, 14.54, -1.9], elbow: [1, -0.8, 0.2], thumb: 'in' } },
  ...rep({ arms: { hand: [3.4, 9.9, -1.3], elbow: [1, -1, 0.1] } }, { go: 2, hold: 0.5, back: 1.4 }),
  grip: 1,
  props: [...dumbbells(), pad(['chest', 0, 0, 0], [2.9, 7.4, 0.7], [0, -0.6, -1.15]), block(2.9, 0.7, 3.4, 0, 0.7, 3.55, 'pad', [-10, 0, 0]), block(0.5, 3.6, 0.5, 0, 0.6, 0, 'steel'), block(0.5, 5.4, 0.5, 0, -4.6, 0, 'steel'), block(0.5, 0.4, 6, 0, -2, 0, 'steel')],
  view: { az: 46, el: 8 },
})
