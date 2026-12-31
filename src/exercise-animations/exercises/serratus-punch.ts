import { dumbbells, exercise, lift, SUPINE_BENT } from '../engine/kit'

export default exercise({
  name: 'Serratus punch',
  label: 'Poussée d’omoplate (dentelé antérieur)',
  main: ['pectoraux'],
  help: ['deltoides'],
  start: { ...SUPINE_BENT, protract: -6, arms: { hand: [1.95, 6.35, -4.7], elbow: [1, 0, 0.3], thumb: 'in' } },
  ...lift({ protract: 18, arms: { hand: [1.95, 7.3, -4.7] } }, { go: 1.1, hold: 0.9, back: 1.6 }),
  grip: 1, props: dumbbells(),
  view: { az: 64, el: 10 },
})
