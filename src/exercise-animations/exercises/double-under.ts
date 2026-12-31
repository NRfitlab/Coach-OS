import { exercise } from '../engine/kit'

const arms = { up: 14, plane: 74, turn: -10, bend: 46, thumb: 'out' } as const

export default exercise({
  name: 'Double-under',
  label: 'Double saut de corde (double-under)',
  main: ['mollets'],
  help: ['avantbras'],
  start: { y: 12, z: -0.1, tilt: 2, legs: { foot: [0.8, 0], h: 2, yaw: 4, heel: 44 }, arms },
  rest: 0,
  steps: [{ to: { y: 10, z: -0.1, tilt: 2, legs: { foot: [0.8, 0], yaw: 4, heel: 44 }, arms }, in: 0.26, ease: 'push', effort: 0.5 }, { to: { y: 8.9, z: -0.1, tilt: 4, legs: { foot: [0.8, 0], yaw: 4, heel: 12 }, arms }, in: 0.14, ease: 'land', effort: 1 }, { to: { y: 10, z: -0.1, tilt: 2, legs: { foot: [0.8, 0], yaw: 4, heel: 44 }, arms }, in: 0.14, ease: 'push', effort: 1 }, { in: 0.26, ease: 'land', effort: 0.5 }],
  grip: 1,
  props: [{ shape: 'rope', size: [0.07], at: 'hands', turns: 2, material: 'steel' }],
  view: { az: 30 },
})
