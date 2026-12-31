import { exercise, ON_BENCH, PRESS_TOP, barbell, bench, rep } from '../engine/kit'

export default exercise({
  name: 'Bench press',
  label: 'Développé couché',
  main: ['pectoraux', 'triceps'],
  help: ['deltoides'],
  start: { ...ON_BENCH, arms: PRESS_TOP },
  ...rep({ arms: { hand: [3.1, 7.05, -3.3] } }, { go: 2, hold: 0.5, back: 1.4 }),
  grip: 1,
  props: [...barbell(), ...bench()],
  view: { az: 42, el: 14 },
})
