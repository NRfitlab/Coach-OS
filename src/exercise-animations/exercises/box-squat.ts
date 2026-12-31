import { exercise, BAR_BACK, SQUAT, barOnBack, rep, step } from '../engine/kit'

export default exercise({
  name: 'Box squat',
  label: 'Squat au box',
  main: ['quadriceps', 'fessiers'],
  help: ['ischios'],
  start: { ...SQUAT, legs: { foot: [2.1, 0], yaw: 20 }, arms: BAR_BACK },
  ...rep({ depth: 0.82, tilt: 40 }, { hold: 1.4 }),
  grip: 1, load: 0.8,
  props: [...barOnBack(), ...step(4.35, -4.6, { w: 4.6, d: 4 })],
  view: { az: 58 },
})
