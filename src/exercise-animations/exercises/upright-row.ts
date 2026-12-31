import { barbell, exercise, lift, STAND } from '../engine/kit'

export default exercise({
  name: 'Upright row',
  label: 'Tirage menton',
  main: ['deltoides', 'hautdos'],
  help: ['biceps'],
  start: { ...STAND, arms: { hang: [2.4, 2.1], thumb: 'in' } },
  ...lift({ arms: { hand: [2.4, 13.1, 2.3], elbow: [1, 0.12, -0.25], thumb: 'in' } }, { go: 1.4, hold: 0.5, back: 2.2 }),
  grip: 1, props: barbell('hands', { plate: 1.5, length: 15 }),
  view: { az: 34 },
})
