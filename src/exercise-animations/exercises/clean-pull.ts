import { barbell, CLEAN_GRIP, exercise, PULL_FLOOR, PULL_HIP, PULL_KNEE } from '../engine/kit'

export default exercise({
  name: 'Clean pull',
  label: 'Tirage d’épaulé (clean pull)',
  main: ['fessiers', 'ischios', 'hautdos'],
  help: ['quadriceps', 'mollets'],
  start: PULL_FLOOR,
  rest: 0.7,
  steps: [
    { to: PULL_KNEE, in: 0.8, effort: 0.8 },
    { to: PULL_HIP, in: 0.38, ease: 'push' },
    // extension complète, épaules hautes, bras toujours tendus
    { to: { y: 10, tilt: -5, shrug: 15, legs: { foot: [1.2, 0], yaw: 10, heel: 40 }, arms: { hang: [CLEAN_GRIP, 2.35], thumb: 'in' } }, in: 0.28, hold: 0.12, ease: 'land' },
    { to: { depth: 0, tilt: 0, legs: { foot: [1.2, 0], yaw: 10, heel: 0 }, arms: { hang: [CLEAN_GRIP, 1.95], thumb: 'in' } }, in: 0.4, hold: 0.4, effort: 0.4 },
    { to: { ...PULL_KNEE, tilt: 48 }, in: 0.9, ease: 'push', effort: 0.5 },
    { in: 0.7, ease: 'land', effort: 0.4 },
  ],
  grip: 1, load: 0.7,
  props: barbell(),
  view: { az: 56 },
})
