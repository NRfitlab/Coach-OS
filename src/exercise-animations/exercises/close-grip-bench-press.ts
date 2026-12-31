import { exercise, ON_BENCH, barbell, bench, rep } from '../engine/kit'

export default exercise({
  name: 'Close-grip bench press',
  label: 'Développé couché prise serrée',
  main: ['triceps', 'pectoraux'],
  help: ['deltoides'],
  start: { ...ON_BENCH, arms: { hand: [1.7, 11.55, -4.35], elbow: [0.4, -0.4, 1], thumb: 'in' } },
  ...rep({ arms: { hand: [1.7, 7.05, -2.9] } }, { go: 2, hold: 0.5, back: 1.4 }),
  grip: 1,
  props: [...barbell(), ...bench()],
  view: { az: 42, el: 14 },
})
