import { bench, exercise, ON_BENCH, rep, upright } from '../engine/kit'

export default exercise({
  name: 'Dumbbell pullover',
  label: 'Pullover à l’haltère',
  main: ['dorsaux'],
  help: ['pectoraux', 'triceps'],
  start: { ...ON_BENCH, shape: { flat: 0, fist: 0.5 }, arms: { hand: [0.55, 10.9, -4.4], elbow: [1, 0.2, 0.5], fingers: [-0.3, 0.3, -1], palm: [-0.6, 0.8, 0.24], flex: 20 } },
  ...rep({ arms: { hand: [0.8, 6.3, -10], elbow: [0.7, 0.8, 0], fingers: [-0.3, 0, -1], palm: [-0.6, 0.8, 0] } }, { rest: 0.7, go: 2.3, hold: 0.4, back: 1.6 }),
  grip: -1, props: [...upright([0, -0.8, 0]), ...bench(4.3, -6.2)],
  view: { az: 72, el: 10 },
})
