import { exercise, SUPINE_BENT, barbell, rep } from '../engine/kit'

export default exercise({
  name: 'Floor press',
  label: 'Développé au sol',
  main: ['triceps', 'pectoraux'],
  help: ['deltoides'],
  start: { ...SUPINE_BENT, arms: { hand: [3.1, 7.32, -4.35], elbow: [1, -0.8, 0.5], thumb: 'in' } },
  ...rep({ arms: { hand: [3.1, 4.05, -3.75] } }, { go: 1.8, hold: 0.7, back: 1.3 }),
  grip: 1,
  props: barbell(),
  view: { az: 42, el: 14 },
})
