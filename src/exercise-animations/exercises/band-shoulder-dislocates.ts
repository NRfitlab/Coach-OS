import { exercise, STAND, link } from '../engine/kit'

const wide = (y: number, z: number, x: number) => ({ hand: [x, y, z], elbow: [0.4, -0.2, -1], thumb: 'in' }) as const

export default exercise({
  name: 'Band shoulder dislocates',
  label: 'Passage d’épaules avec bande',
  main: ['deltoides', 'hautdos'],
  help: [],
  start: { ...STAND, z: -0.5, arms: wide(8.8, 2.4, 3.8) },
  rest: 0.4,
  steps: [{ to: { arms: wide(14.4, 5.2, 4.7) }, in: 1 }, { to: { arms: wide(18.9, 0.3, 5) }, in: 1 }, { to: { arms: wide(14.2, -4, 5) }, in: 1.1 }, { to: { arms: wide(9.6, -2.6, 4) }, in: 1, hold: 0.4 }, { to: { arms: wide(14.2, -4, 5) }, in: 1 }, { to: { arms: wide(18.9, 0.3, 5) }, in: 1.1 }, { to: { arms: wide(14.4, 5.2, 4.7) }, in: 1 }, { in: 1 }],
  grip: 1,
  props: [link('handL', 'handR')],
  view: { az: 42 },
})
