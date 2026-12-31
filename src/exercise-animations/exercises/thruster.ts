import { exercise, CLEAN_GRIP, FRONT_RACK, RACK_OFF, SQUAT, barbell } from '../engine/kit'

// coudes sous la barre pendant la poussée, jamais plus écartés que les mains
const PASS = { hand: ['chest', CLEAN_GRIP, 3.2, 3.5], elbow: [0, -1, 0.6], thumb: 'in' } as const

export default exercise({
  name: 'Thruster',
  label: 'Thruster',
  main: ['quadriceps', 'deltoides'],
  help: ['fessiers', 'triceps'],
  start: { ...SQUAT, ...FRONT_RACK },
  rest: 0.7,
  steps: [{ to: { depth: 1, tilt: 20 }, in: 1.5, hold: 0.15 }, { to: { depth: 0, tilt: 0 }, in: 0.75, via: true, ease: 'push' }, { to: { depth: 0, tilt: 0, ...RACK_OFF, arms: PASS }, in: 0.22, via: true, ease: 'push' }, { to: { depth: 0, tilt: 0, ...RACK_OFF, arms: { reach: [CLEAN_GRIP, 0.55], elbow: [0, -1, 0.8], thumb: 'in' } }, in: 0.33, hold: 0.6, ease: 'land' }, { to: { depth: 0, tilt: 0, ...RACK_OFF, arms: PASS }, in: 0.6, via: true, ease: 'push', effort: 0.4 }, { in: 0.55, ease: 'land' }],
  grip: 1, load: 0.4,
  props: barbell(),
  view: { az: 48 },
})
