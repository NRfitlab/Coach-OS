import { exercise, PULL_DOWN, PULL_FLOOR, PULL_HIGH, PULL_HIP, PULL_KNEE, PULL_TURN, PULL_UP, RACK_LOW, RACK_STAND, barbell } from '../engine/kit'

export default exercise({
  name: 'Squat clean',
  label: 'Épaulé complet (squat clean)',
  main: ['quadriceps', 'fessiers', 'hautdos'],
  help: ['ischios'],
  start: PULL_FLOOR,
  rest: 0.7,
  steps: [{ to: PULL_KNEE, in: 0.75, effort: 0.8 }, { to: PULL_HIP, in: 0.35, via: true, ease: 'push' }, { to: PULL_HIGH, in: 0.25, via: true, ease: 'linear' }, { to: PULL_UP, in: 0.2, via: true, ease: 'linear' }, { to: PULL_TURN, in: 0.2, via: true, ease: 'linear' }, { to: RACK_LOW, in: 0.25, hold: 0.3, ease: 'land', effort: 0.8 }, { to: RACK_STAND, in: 1.3, hold: 0.7 }, { to: { ...PULL_TURN, y: 9.2 }, in: 0.4, via: true, ease: 'push', effort: 0.4 }, { to: PULL_DOWN, in: 0.2, via: true, ease: 'linear', effort: 0.4 }, { to: PULL_HIP, in: 0.45, ease: 'land', hold: 0.2, effort: 0.4 }, { to: PULL_KNEE, in: 0.55, via: true, ease: 'push', effort: 0.4 }, { in: 0.55, ease: 'land' }],
  grip: 1, load: 0.6,
  props: barbell(),
  view: { az: 50 },
})
