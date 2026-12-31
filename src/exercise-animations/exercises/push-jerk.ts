import { exercise, BAR_PRESS, PAST_FACE, RACK_OFF, RACK_STAND, barbell } from '../engine/kit'

export default exercise({
  name: 'Push jerk',
  label: 'Jeté poussé',
  main: ['deltoides', 'triceps'],
  help: ['quadriceps'],
  start: { ...RACK_STAND, ...RACK_OFF, legs: { foot: [1.5, 0], yaw: 12, heel: 0 }, neck: [-12, 0, 0], arms: BAR_PRESS },
  rest: 0.8, steps: [{ to: { y: 8.1, tilt: 0 }, in: 0.5, effort: 0.5 }, { to: { y: 10, tilt: 0, neck: [-14, 0, 0], legs: { heel: 38 }, arms: { hand: [2.75, 16.8, 3.4], elbow: [1, -0.5, 0.5], thumb: 'in' } }, in: 0.32, via: true, ease: 'push' }, { to: { y: 7.9, tilt: 6, neck: [0, 0, 0], legs: { foot: [1.8, 0], heel: 0, yaw: 16 }, arms: { reach: [2.75, 0.6], elbow: [1, -0.5, 0.5], thumb: 'in' } }, in: 0.32, hold: 0.45, ease: 'land' }, { to: { depth: 0, tilt: 0, neck: [0, 0, 0], legs: { foot: [1.8, 0], yaw: 16 }, arms: { reach: [2.75, 0.6], elbow: [1, -0.5, 0.5], thumb: 'in' } }, in: 0.7, hold: 0.8 }, { to: { depth: 0, tilt: 0, neck: [-14, 0, 0], arms: PAST_FACE }, in: 0.75, via: true, ease: 'push', effort: 0.4 }, { in: 0.6, ease: 'land' }],
  grip: 1,
  props: barbell(),
  view: { az: 46 },
})
