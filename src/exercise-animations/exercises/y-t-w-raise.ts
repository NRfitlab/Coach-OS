import { exercise, BENT, BOTH, dumbbells } from '../engine/kit'

const down = { hang: [-0.6], thumb: 'fwd' } as const

export default exercise({
  name: 'Y-T-W raise',
  label: 'Élévations Y-T-W',
  main: ['hautdos', 'deltoides'],
  help: [],
  start: { ...BENT, tilt: 74, arms: down },
  rest: 0.5,
  steps: [{ to: { arms: { up: 152, plane: 42, bend: 6, thumb: 'up' } }, in: 1.1, hold: 0.6 }, { in: 1, hold: 0.3 }, { to: { arms: { up: 88, plane: 88, bend: 6, thumb: 'up' } }, in: 1.1, hold: 0.6 }, { in: 1, hold: 0.3 }, { to: { arms: { hand: ['chest', 3.9, 2.9, 0], elbow: [1, 0.2, -0.6], thumb: 'up' } }, in: 1.1, hold: 0.6 }, { in: 1 }],
  grip: 1,
  props: dumbbells(BOTH, 0.4),
  view: { az: 26, el: 14 },
})
