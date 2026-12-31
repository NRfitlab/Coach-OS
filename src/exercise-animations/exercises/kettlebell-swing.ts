import { exercise, kettlebells } from '../engine/kit'

export default exercise({
  name: 'Kettlebell swing',
  label: 'Balancé de kettlebell',
  main: ['fessiers', 'ischios'],
  help: ['erecteurs', 'abdominaux'],
  start: { y: 7.7, tilt: 62, legs: { foot: [2.5, 0], yaw: 18 }, arms: { hand: [0.42, 5.2, -0.3], elbow: [1, 0, -0.4], thumb: 'in', flex: 5 } },
  rest: 0, steps: [{ to: { y: 8.4, tilt: 38, arms: { hand: [0.42, 6.9, 2.6], elbow: [1, 0, -0.4], thumb: 'in' } }, in: 0.26, ease: 'push', effort: 0.8 }, { to: { depth: 0, tilt: -2, arms: { hand: [0.42, 13.4, 5.6] } }, in: 0.49, hold: 0.12, ease: 'land', effort: 1 }, { to: { y: 8.4, tilt: 38, arms: { hand: [0.42, 6.9, 2.6], elbow: [1, 0, -0.4], thumb: 'in' } }, in: 0.52, ease: 'push', effort: 0.4 }, { in: 0.25, ease: 'land', effort: 0.35 }],
  grip: 1, load: 0.12,
  props: kettlebells(['hands'], 0.85, { along: true }),
  view: { az: 62 },
})
