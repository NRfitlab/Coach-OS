import { exercise } from '../engine/kit'

const arms = { up: 16, plane: 40, bend: 50 } as const

export default exercise({
  name: 'Pogo hops',
  label: 'Sauts pogo',
  main: ['mollets'],
  help: [],
  start: { y: 9.35, z: -0.1, tilt: 2, legs: { foot: [1.2, 0], yaw: 6, heel: 16 }, arms },
  rest: 0,
  steps: [{ to: { y: 9.98, z: -0.1, tilt: 2, legs: { foot: [1.2, 0], yaw: 6, heel: 44 }, arms }, in: 0.12, ease: 'push' }, { to: { y: 11.5, z: -0.1, tilt: 2, legs: { foot: [1.2, 0], h: 1.5, yaw: 6, heel: 44 }, arms }, in: 0.24, ease: 'land', effort: 0.5 }, { to: { y: 9.98, z: -0.1, tilt: 2, legs: { foot: [1.2, 0], yaw: 6, heel: 44 }, arms }, in: 0.24, ease: 'push', effort: 0.5 }, { in: 0.12, ease: 'land', effort: 1 }],
})
