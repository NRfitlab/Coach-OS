import { exercise, KB_RACK, KB_SWING, kettlebells } from '../engine/kit'

const free = { up: 24, plane: 80, bend: 12 } as const

export default exercise({
  name: 'Kettlebell clean',
  label: 'Épaulé au kettlebell',
  main: ['fessiers', 'ischios'],
  help: ['avantbras', 'biceps'],
  start: { y: 6.4, tilt: 66, legs: { foot: [2.5, 0], yaw: 18 }, armR: { hand: [0.4, 2.7, 3], elbow: [1, 0, -0.4], thumb: 'in' }, armL: free },
  rest: 0.7,
  steps: [{ to: { y: 7.4, tilt: 62, armR: { hand: [0, 5.1, -0.9], elbow: [1, 0.3, -0.4], thumb: 'in' } }, in: 0.6, effort: 0.4 }, { to: { y: 8.3, tilt: 38, armR: { hand: [0.1, 6, 2.9], elbow: [1, 0, -0.4], thumb: 'in' } }, in: 0.25, via: true, ease: 'push' }, { to: { y: 9.2, tilt: 2, armR: { hand: [0.9, 10.6, 3], elbow: [0.7, -0.6, -0.8], thumb: 'in' } }, in: 0.25, via: true, ease: 'linear' }, { to: { depth: 0, tilt: 0, armR: KB_RACK }, in: 0.35, hold: 0.9, ease: 'land', effort: 0.7 }, { to: { y: 9, tilt: 8, armR: { hand: [0.9, 10, 3.2], elbow: [0.7, -0.6, -0.8], thumb: 'in' } }, in: 0.5, effort: 0.4 }, { to: { y: 8.3, tilt: 38, armR: { hand: [0.1, 6, 2.9], elbow: [1, 0, -0.4], thumb: 'in' } }, in: 0.35, via: true, ease: 'push', effort: 0.5 }, { to: { y: 7.4, tilt: 62, armR: { hand: [0, 5.1, -0.9], elbow: [1, 0.3, -0.4], thumb: 'in' } }, in: 0.35, ease: 'land', effort: 0.5 }, { in: 0.6 }],
  grip: 1, load: 0.12,
  props: kettlebells(['handR'], 0.85, { swing: [0, 0, 0, 25, KB_SWING, 25, 0, 0, 0] }),
  view: { az: -44 },
})
