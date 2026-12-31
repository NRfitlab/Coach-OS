import { exercise, dumbbells } from '../engine/kit'

const free = { up: 20, plane: 60, bend: 20 } as const

export default exercise({
  name: 'Dumbbell snatch',
  label: 'Arraché à un bras avec haltère',
  main: ['fessiers', 'deltoides'],
  help: ['ischios', 'hautdos'],
  start: { y: 5.3, tilt: 70, legs: { foot: [1.9, 0], yaw: 16 }, armR: { hand: [0.2, 1.2, 2], elbow: [1, 0, -0.3], thumb: 'in' }, armL: free },
  rest: 0.7,
  steps: [{ to: { y: 8.5, tilt: 24, armR: { hand: [0.6, 7.4, 3], elbow: [1, 0, -0.3], thumb: 'in' } }, in: 0.6, via: true, ease: 'push', effort: 1 }, { to: { y: 10, tilt: -4, legs: { foot: [1.9, 0], yaw: 16, heel: 38 }, armR: { hand: [1.9, 13.4, 4], elbow: [1, 0.2, -0.5], thumb: 'in' }, armL: { up: 34, plane: 80, bend: 12 } }, in: 0.25, via: true, ease: 'linear', effort: 1 }, { to: { y: 8.1, tilt: 8, legs: { foot: [1.9, 0], yaw: 16, heel: 0 }, armR: { reach: [2.1, 0.5], thumb: 'in' }, armL: { up: 42, plane: 80, bend: 10 } }, in: 0.4, hold: 0.3, ease: 'land' }, { to: { depth: 0, tilt: 0, armR: { reach: [2.1, 0.5], thumb: 'in' } }, in: 0.6, hold: 0.8, effort: 1 }, { to: { y: 8.8, tilt: 14, armR: { hand: [2.1, 13.4, 3.5], elbow: [0.4, -1, 0], thumb: 'in' } }, in: 0.7, effort: 0.4 }, { in: 1.1 }],
  grip: 1, load: 0.12,
  props: dumbbells(['handR']),
  view: { az: 40 },
})
