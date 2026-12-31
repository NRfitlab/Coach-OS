import { exercise } from '../engine/kit'

const arms = { up: 16, plane: 74, turn: -10, bend: 46, thumb: 'out' } as const

export default exercise({
  name: 'Jump rope',
  label: 'Corde à sauter',
  main: ['mollets'],
  help: ['avantbras'],
  start: { y: 10.7, z: -0.1, tilt: 2, legs: { foot: [0.8, 0], h: 0.75, yaw: 4, heel: 42 }, arms },
  rest: 0,
  steps: [{ to: { y: 9.95, z: -0.1, tilt: 2, legs: { foot: [0.8, 0], yaw: 4, heel: 40 }, arms }, in: 0.18, ease: 'push', effort: 0.5 }, { to: { y: 9.2, z: -0.1, tilt: 3, legs: { foot: [0.8, 0], yaw: 4, heel: 14 }, arms }, in: 0.13, ease: 'land', effort: 1 }, { to: { y: 9.95, z: -0.1, tilt: 2, legs: { foot: [0.8, 0], yaw: 4, heel: 40 }, arms }, in: 0.13, ease: 'push', effort: 1 }, { in: 0.18, ease: 'land', effort: 0.5 }],
  grip: 1,
  props: [{ shape: 'rope', size: [0.07], at: 'hands', turns: 1, material: 'steel' }],
  view: { az: 30 },
})
