import { exercise, OVERHEAD_FACE, OVERHEAD_START, OVERHEAD_TOP, barbell } from '../engine/kit'

export default exercise({
  name: 'Overhead press',
  label: 'Développé militaire',
  main: ['deltoides', 'triceps'],
  help: ['hautdos', 'abdominaux'],
  start: OVERHEAD_START,
  rest: 0.9,
  steps: [{ to: OVERHEAD_FACE, in: 0.6, ease: 'push' }, { to: OVERHEAD_TOP, in: 0.9, hold: 0.8, ease: 'land' }, { to: OVERHEAD_FACE, in: 1.3, ease: 'push' }, { in: 0.9, ease: 'land' }],
  grip: 1, load: 0.4,
  props: barbell(),
  view: { az: 48 },
})
