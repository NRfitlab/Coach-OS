import { exercise, PULL_FLOOR, PULL_HIGH, PULL_HIP, PULL_KNEE, barbell } from '../engine/kit'

const arms = { hang: [4.6, 1.95], thumb: 'in' } as const, over = { reach: [4.6, 0.6], elbow: [0.5, -0.5, -0.7], thumb: 'in' } as const

export default exercise({
  name: 'Power snatch',
  label: 'Arraché de puissance',
  main: ['fessiers', 'hautdos', 'deltoides'],
  help: ['ischios', 'quadriceps'],
  start: { ...PULL_FLOOR, y: 5.7, tilt: 62, arms },
  rest: 0.7,
  steps: [{ to: { ...PULL_KNEE, tilt: 56, y: 7.8, arms }, in: 0.75, effort: 0.8 }, { to: { ...PULL_HIP, arms }, in: 0.35, via: true, ease: 'push', effort: 1 }, { to: { ...PULL_HIGH, arms: { hand: [4.4, 12.2, 2.4], elbow: [0.4, 0.7, -0.7], thumb: 'in' } }, in: 0.25, via: true, ease: 'linear', effort: 1 }, { to: { y: 9.2, tilt: 4, legs: { foot: [1.6, 0], yaw: 16, heel: 14 }, arms: { hand: ['chest', 4.5, 2.6, 3.35], elbow: [0.6, 0, -0.7], thumb: 'in' } }, in: 0.15, via: true, ease: 'linear' }, { to: { y: 7.7, tilt: 10, legs: { foot: [1.8, 0], yaw: 18, heel: 0 }, arms: over }, in: 0.4, hold: 0.4, ease: 'land', effort: 0.8 }, { to: { depth: 0, tilt: 2, legs: { foot: [1.8, 0], yaw: 18 }, arms: over }, in: 0.8, hold: 0.8, effort: 1 }, { to: { depth: 0, tilt: 0, arms: { hand: ['chest', 4.5, 2.4, 2.7], elbow: [0.5, -0.5, -0.7], thumb: 'in' } }, in: 0.6, via: true, ease: 'push', effort: 0.4 }, { to: { ...PULL_HIP, arms }, in: 0.6, ease: 'land', hold: 0.2, effort: 0.4 }, { in: 1.1 }],
  grip: 1, load: 0.5,
  props: barbell(),
  view: { az: 46 },
})
