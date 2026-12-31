import { barbell, exercise, PULL_HIGH, PULL_HIP } from '../engine/kit'

const arms = { hang: [4.6, 1.95], thumb: 'in' } as const, over = { reach: [4.6, 0.6], elbow: [0.5, -0.5, -0.7], thumb: 'in' } as const

export default exercise({
  name: 'Hang power snatch',
  label: 'Arraché de puissance depuis la suspension',
  main: ['fessiers', 'hautdos', 'deltoides'],
  help: ['ischios', 'quadriceps'],
  start: { depth: 0, tilt: 0, legs: { foot: [1.2, 0], yaw: 10, heel: 0 }, arms },
  rest: 0.6,
  steps: [
    { to: { y: 8.25, tilt: 46, arms }, in: 0.9, hold: 0.1, effort: 0.5 },
    { to: { ...PULL_HIP, arms }, in: 0.35, via: true, ease: 'push' },
    { to: { ...PULL_HIGH, arms: { hand: [4.4, 12.2, 2.4], elbow: [0.4, 0.7, -0.7], thumb: 'in' } }, in: 0.25, via: true, ease: 'linear' },
    { to: { y: 9.2, tilt: 4, legs: { foot: [1.6, 0], yaw: 16, heel: 14 }, arms: { hand: ['chest', 4.5, 2.6, 3.35], elbow: [0.6, 0, -0.7], thumb: 'in' } }, in: 0.15, via: true, ease: 'linear' },
    { to: { y: 7.7, tilt: 10, legs: { foot: [1.8, 0], yaw: 18, heel: 0 }, arms: over }, in: 0.4, hold: 0.4, ease: 'land', effort: 0.8 },
    { to: { depth: 0, tilt: 2, legs: { foot: [1.8, 0], yaw: 18, heel: 0 }, arms: over }, in: 0.8, hold: 0.8 },
    { to: { depth: 0, tilt: 0, arms: { hand: ['chest', 4.5, 2.4, 2.7], elbow: [0.5, -0.5, -0.7], thumb: 'in' } }, in: 0.6, via: true, ease: 'push', effort: 0.4 },
    { in: 0.7, ease: 'land', effort: 0.3 },
  ],
  grip: 1, load: 0.5,
  props: barbell(),
  view: { az: 42 },
})
