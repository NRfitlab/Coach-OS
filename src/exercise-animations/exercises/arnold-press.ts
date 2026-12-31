import { exercise, SITTING, bench, dumbbells, pad } from '../engine/kit'
import type { Arm } from '../engine/types'

/** À mi-course, coudes ouverts sur les côtés : la paume a fait un demi-tour en passant par la prise neutre. */
const open: Arm = { hand: ['chest', 2.9, 2.6, 2], elbow: [0.6, -1, 0.2], thumb: [-0.2, 0, -1] }

export default exercise({
  name: 'Arnold press',
  label: 'Arnold press',
  main: ['deltoides'],
  help: ['triceps'],
  start: { ...SITTING, tilt: -4, legs: { foot: [2, 3.9], yaw: 12 }, arms: { hand: ['chest', 1.1, 1.5, 2.9], elbow: [0.35, -1, 0.5], thumb: 'out' } },
  rest: 0.9, steps: [{ to: { arms: open }, in: 0.8, via: true, ease: 'push' }, { to: { arms: { hand: [2.1, 16.93, 0.1], elbow: [1, -0.2, 0.2], thumb: 'in' } }, in: 0.75, hold: 0.7, ease: 'land' }, { to: { arms: open }, in: 0.95, via: true, ease: 'push' }, { in: 1, ease: 'land' }],
  grip: 1,
  props: [...dumbbells(), ...bench(4.6, -2.4, 2.4), pad(['chest', 0, 0, 0], [2.9, 6, 0.6], [0, -1, -1.15])],
  view: { az: 38 },
})
