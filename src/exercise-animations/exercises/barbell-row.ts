import { exercise, BENT, barbell, lift } from '../engine/kit'

export default exercise({
  name: 'Barbell row',
  label: 'Rowing barre',
  main: ['dorsaux', 'hautdos'],
  help: ['biceps', 'erecteurs', 'deltoides'],
  start: { ...BENT, arms: { hang: [2.4, 2.2], thumb: 'in' } },
  ...lift({ arms: { hand: ['waist', 2.4, 0.6, 2.4], elbow: [0.5, 1, -0.2], thumb: 'in' } }),
  grip: 1, load: 0.4,
  props: barbell(),
  view: { az: 58 },
})
