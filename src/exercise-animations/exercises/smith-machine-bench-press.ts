import { barbell, bench, block, exercise, ON_BENCH, rep } from '../engine/kit'
import type { Shape } from '../engine/types'

export default exercise({
  name: 'Smith machine bench press',
  label: 'Développé couché à la Smith machine',
  main: ['pectoraux', 'triceps'],
  help: ['deltoides'],
  start: { ...ON_BENCH, arms: { hand: [3, 11.38, -3.75], elbow: [1, -0.8, 0.5], thumb: 'in' } },
  ...rep({ arms: { hand: [3, 7.1, -3.75] } }, { go: 2.2, hold: 0.3, back: 1.5 }),
  grip: 1,
  // la barre coulisse sur deux rails verticaux : son trajet reste droit
  props: [...barbell('hands', { plate: 1.9, length: 15 }), ...bench(), ...[-5.1, 5.1].flatMap((x): Shape[] => [{ ...block(0.35, 19, 0.35, x, -3.75, 0, 'steel'), background: true }, { ...block(0.7, 0.4, 5, x, -3.75, 0, 'dark'), background: true }]), { ...block(10.6, 0.5, 0.5, 0, -3.75, 19, 'dark'), background: true }],
  view: { az: 50, el: 12 },
})
